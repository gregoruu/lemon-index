package ee.lemonindex.inspection.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.file.OpenDataServer;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@SpringBootTest(properties = { "automatic-import.dataset-id=test-dataset", "automatic-import.first-year=2019" })
@Import(TestcontainersConfiguration.class)
class AutomaticImportServiceTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP\n";

	static final OpenDataServer server = new OpenDataServer();

	@Autowired
	AutomaticImportService automaticImportService;

	@Autowired
	FaultImportService faultImportService;

	@Autowired
	InspectionImportService inspectionImportService;

	@Autowired
	JdbcClient jdbcClient;

	@DynamicPropertySource
	static void useTheLocalServer(DynamicPropertyRegistry registry) {
		registry.add("automatic-import.base-url", () -> server.url("/api"));
	}

	@AfterAll
	static void stopServer() {
		server.stop();
	}

	@BeforeEach
	void emptyTablesAndPublishFiles() throws IOException {
		jdbcClient.sql("truncate inspection, fault, failure_count, fault_count, fault_count_total, imported_file").update();
		server.clear();
		server.publish("rike.csv", faultFile());
		server.publish("2018", HEADER + row("2018-12"));
		server.publish("2019", HEADER + row("2019-12"));
		server.publish("2020", HEADER + row("2020-12"));
		server.publish("2021", HEADER + row("2021-12"));
	}

	@Test
	void importsTheFaultFileAndEveryFullYearFromTheFirstYear() {
		automaticImportService.importNewFiles(2021);

		assertThat(server.downloadedTitles()).containsExactly("rike.csv", "2019", "2020");
		assertThat(importedNames()).containsExactly("2019", "2020", "rike.csv");
		assertThat(countFaults()).isEqualTo(19);
		assertThat(countInspections(2019)).isEqualTo(1);
		assertThat(countInspections(2020)).isEqualTo(1);
		assertThat(countedYears()).containsExactly(2019, 2020);
	}

	@Test
	void doesNotDownloadAnOlderImportedYearAgain() {
		automaticImportService.importNewFiles(2021);
		server.forgetDownloads();

		automaticImportService.importNewFiles(2021);

		assertThat(server.downloadedTitles()).containsExactly("rike.csv", "2020");
	}

	@Test
	void doesNotImportUnchangedFilesAgain() {
		automaticImportService.importNewFiles(2021);
		List<OffsetDateTime> importTimes = importTimes();

		automaticImportService.importNewFiles(2021);

		assertThat(importTimes()).isEqualTo(importTimes);
	}

	@Test
	void importsLastYearAgainWhenItsFileHasChanged() {
		automaticImportService.importNewFiles(2021);
		server.publish("2020", HEADER + row("2020-11") + row("2020-12"));

		automaticImportService.importNewFiles(2021);

		assertThat(countInspections(2020)).isEqualTo(2);
	}

	@Test
	void importsTheFaultFileAgainWhenItHasChanged() throws IOException {
		automaticImportService.importNewFiles(2021);
		server.publish("rike.csv", faultFile() + "999,Uus rike,NIMETUS,YLEVAATUS,,E,J,E,3,2022-06-29 14:41:13,,5.3.4.9.,\n");

		automaticImportService.importNewFiles(2021);

		assertThat(countFaults()).isEqualTo(20);
	}

	@Test
	void countsTheImportedYearsAgainWhenAFaultCodeHasChanged() throws IOException {
		automaticImportService.importNewFiles(2021);
		server.publish("rike.csv", faultFile().replace(",5.3.4.3.,", ",1.4.1.,"));

		automaticImportService.importNewFiles(2021);

		assertThat(countedFaultGroups()).containsExactly("1");
	}

	@Test
	void importsTheOtherYearsWhenOneAddressIsBroken() {
		server.publishAtBrokenAddress("2019");

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2019]");

		assertThat(importedNames()).containsExactly("2020", "rike.csv");
	}

	@Test
	void failsWhenAnOlderYearHasNoDecemberInspections() {
		server.publish("2019", HEADER + row("2019-11"));

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2019]");

		assertThat(countInspections(2019)).isZero();
	}

	@Test
	void importsTheYearThatHasEnded() {
		automaticImportService.importNewFiles(2021);

		automaticImportService.importNewFiles(2022);

		assertThat(countInspections(2021)).isEqualTo(1);
	}

	@Test
	void waitsForTheDecemberInspectionsOfLastYear() {
		server.publish("2020", HEADER + row("2020-11"));

		automaticImportService.importNewFiles(2021);

		assertThat(importedNames()).containsExactly("2019", "rike.csv");
		assertThat(countInspections(2020)).isZero();
	}

	@Test
	void importsLastYearOnceItHasDecemberInspections() {
		server.publish("2020", HEADER + row("2020-11"));
		automaticImportService.importNewFiles(2021);
		server.publish("2020", HEADER + row("2020-11") + row("2020-12"));

		automaticImportService.importNewFiles(2021);

		assertThat(countInspections(2020)).isEqualTo(2);
	}

	@Test
	void importsTheOtherYearsWhenOneFails() {
		server.publish("2019", HEADER + row("2019-12") + "a broken row\n");

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2019]");

		assertThat(importedNames()).containsExactly("2020", "rike.csv");
		assertThat(countInspections(2019)).isZero();
		assertThat(countInspections(2020)).isEqualTo(1);
	}

	@Test
	void keepsTheOldRowsWhenAChangedFileFails() {
		automaticImportService.importNewFiles(2021);
		server.publish("2020", HEADER + row("2020-12") + "a broken row\n");

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2020]");

		assertThat(countInspections(2020)).isEqualTo(1);
		assertThat(countedYears()).containsExactly(2019, 2020);
	}

	@Test
	void triesAFailedYearAgainInTheNextRun() {
		server.publish("2019", "not a csv file");
		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2019]");
		server.publish("2019", HEADER + row("2019-12"));

		automaticImportService.importNewFiles(2021);

		assertThat(countInspections(2019)).isEqualTo(1);
	}

	@Test
	void rejectsAFileOfAnotherYear() {
		server.publish("2020", HEADER + row("2018-11"));

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021))
			.hasMessage("Import failed for years [2020]");

		assertThat(importedNames()).containsExactly("2019", "rike.csv");
		assertThat(countInspections(2018)).isZero();
	}

	@Test
	void failsWhenTheDatasetLacksAYear() {
		assertThatThrownBy(() -> automaticImportService.importNewFiles(2023))
			.hasMessage("Import failed for years [2022]");

		assertThat(importedNames()).containsExactly("2019", "2020", "2021", "rike.csv");
	}

	@Test
	void doesNotImportYearsWhenTheFaultFileFails() {
		server.publish("rike.csv", "not a csv file");

		assertThatThrownBy(() -> automaticImportService.importNewFiles(2021)).hasMessageContaining("header column");

		assertThat(server.downloadedTitles()).containsExactly("rike.csv");
		assertThat(importedNames()).isEmpty();
	}

	@Test
	void doesNotDownloadAnOlderYearImportedByHand(@TempDir Path directory) throws IOException {
		faultImportService.importFile(new ClassPathResource("rike_sample.csv").getFilePath());
		Path file = Files.writeString(directory.resolve("yv_2019.csv"), HEADER + row("2019-12"));
		inspectionImportService.importFile(file);

		automaticImportService.importNewFiles(2021);

		assertThat(server.downloadedTitles()).containsExactly("rike.csv", "2020");
	}

	@Test
	void twoRunsAtOnceImportEachFileOnce() throws Exception {
		ExecutorService executor = Executors.newFixedThreadPool(2);
		try {
			Future<?> firstRun = executor.submit(() -> automaticImportService.importNewFiles(2021));
			Future<?> secondRun = executor.submit(() -> automaticImportService.importNewFiles(2021));
			firstRun.get(30, TimeUnit.SECONDS);
			secondRun.get(30, TimeUnit.SECONDS);
		}
		finally {
			executor.shutdownNow();
		}

		assertThat(countFaults()).isEqualTo(19);
		assertThat(countInspections(2019)).isEqualTo(1);
		assertThat(countInspections(2020)).isEqualTo(1);
		assertThat(countedYears()).containsExactly(2019, 2020);
	}

	static String faultFile() throws IOException {
		return new ClassPathResource("rike_sample.csv").getContentAsString(StandardCharsets.UTF_8);
	}

	static String row(String month) {
		return "BSN Auto OÜ,MM,0878," + month + ",KORRALINE,KORDUVALE,OV:100103882,1,2002,VOLVO,S60,M1,SEDAAN\n";
	}

	long countFaults() {
		return jdbcClient.sql("select count(*) from fault").query(Long.class).single();
	}

	long countInspections(int year) {
		return jdbcClient.sql("select count(*) from inspection where extract(year from inspection_month) = ?")
			.param(year)
			.query(Long.class)
			.single();
	}

	List<Integer> countedYears() {
		return jdbcClient.sql("select inspection_year from failure_count order by inspection_year")
			.query(Integer.class)
			.list();
	}

	List<String> countedFaultGroups() {
		return jdbcClient.sql("select distinct split_part(code, '.', 1) from fault_count").query(String.class).list();
	}

	List<String> importedNames() {
		return jdbcClient.sql("select name from imported_file order by name").query(String.class).list();
	}

	List<OffsetDateTime> importTimes() {
		return jdbcClient.sql("select imported_at from imported_file order by name")
			.query(OffsetDateTime.class)
			.list();
	}

}
