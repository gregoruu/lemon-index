package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.doThrow;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.service.InspectionImportService;
import ee.lemonindex.inspection.service.PeriodicInspectionService;
import ee.lemonindex.statistics.repository.FailureCountRow;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@ExtendWith(OutputCaptureExtension.class)
class FailureCountServiceTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP";

	@Autowired
	InspectionImportService inspectionImportService;

	@Autowired
	JdbcClient jdbcClient;

	@MockitoSpyBean
	PeriodicInspectionService periodicInspectionService;

	@TempDir
	Path tempDir;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate inspection, failure_count").update();
	}

	@Test
	void savesTheCountsOfAnImportedYear() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-05", "KORRALINE", "KORDUVALE", "2", "2015", "VOLVO", "S60"),
				row("2025-07", "KORRALINE", "KORRAS", "3", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FailureCountRow("VOLVO", "S60", 2025, 10, 2, 1),
				new FailureCountRow("TOYOTA", "AVENSIS", 2025, 15, 1, 0));
	}

	@Test
	void savesTheFamilyOfTheModelAndTheSlugs() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORRAS", "1", "2012", "VOLKSWAGEN", "PASSAT VARIANT"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow passat = new FamilyRow("VOLKSWAGEN", "PASSAT VARIANT", "PASSAT", "volkswagen", "passat");
		assertThat(families).containsExactly(passat);
	}

	@Test
	void savesTheSlugOfTheCanonicalMake() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORRAS", "1", "2018", "TESLA MOTORS", "MODEL S"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow modelS = new FamilyRow("TESLA MOTORS", "MODEL S", "MODEL S", "tesla", "model-s");
		assertThat(families).containsExactly(modelS);
	}

	@Test
	void savesTheFamilyFromTheExceptions() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORRAS", "1", "2012", "OPEL", "ZAFIRA TOURER"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow zafira = new FamilyRow("OPEL", "ZAFIRA TOURER", "ZAFIRA", "opel", "zafira");
		assertThat(families).containsExactly(zafira);
	}

	@Test
	void logsTheNamesWithoutAFamilyLargestFirst(CapturedOutput output) throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "HYUNDAI", "COUPE"),
				row("2025-03", "KORRALINE", "KORRAS", "2", "2010", "AUDI", "COUPE"),
				row("2025-04", "KORRALINE", "KORRAS", "3", "2012", "AUDI", "COUPE"));

		inspectionImportService.importFile(file);

		assertThat(output.getOut()).containsSubsequence("No family for AUDI COUPE in 2025, vehicles: 2",
				"No family for HYUNDAI COUPE in 2025, vehicles: 1");
	}

	@Test
	void doesNotLogANameWithAFamily(CapturedOutput output) throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLKSWAGEN", "KOMBI"),
				row("2025-04", "KORRALINE", "KORRAS", "2", "2012", "VOLKSWAGEN", "PASSAT VARIANT"));

		inspectionImportService.importFile(file);

		assertThat(output.getOut()).doesNotContain("No family for");
	}

	@Test
	void ignoresRepeatInspections() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORDUVALE", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORDUV", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-05", "KORDUV", "KORRAS", "2", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 1));
	}

	@Test
	void ignoresOtherInspectionTypes() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-06", "ERAKORRALINE", "KORDUVALE", "1", "2015", "VOLVO", "S60"),
				row("2025-06", "ERAKORRALINE", "KORDUVALE", "2", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void leavesOutRowsWithoutVehicleId() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORRALINE", "KORDUVALE", "", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void leavesOutRowsWithoutFirstRegistrationYear() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORRALINE", "KORDUVALE", "2", "", "VOLVO", "S60"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void leavesOutRowsWithoutMakeOrModel() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORRALINE", "KORDUVALE", "2", "2015", "", "S60"),
				row("2025-05", "KORRALINE", "KORDUVALE", "3", "2015", "VOLVO", ""));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void leavesOutRowsWithoutDecision() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORRALINE", "", "2", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void reimportingAYearReplacesItsCounts() throws IOException {
		Path firstFile = file(
				row("2025-03", "KORRALINE", "KORDUVALE", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORRALINE", "KORRAS", "2", "2012", "BMW", "320D"));
		inspectionImportService.importFile(firstFile);
		Path secondFile = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-08", "KORRALINE", "KORRAS", "2", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(secondFile);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0),
				new FailureCountRow("TOYOTA", "AVENSIS", 2025, 15, 1, 0));
	}

	@Test
	void importingAnotherYearKeepsItsCounts() throws IOException {
		Path fileFrom2024 = file(row("2024-03", "KORRALINE", "KORDUVALE", "1", "2015", "VOLVO", "S60"));
		inspectionImportService.importFile(fileFrom2024);
		Path fileFrom2025 = file(row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(fileFrom2025);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FailureCountRow("VOLVO", "S60", 2024, 9, 1, 1),
				new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 0));
	}

	@Test
	void aFailedCountRollsBackTheImport() throws IOException {
		Path firstFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "1", "2015", "VOLVO", "S60"));
		inspectionImportService.importFile(firstFile);
		Path secondFile = file(
				row("2025-03", "KORRALINE", "KORRAS", "1", "2015", "VOLVO", "S60"),
				row("2025-08", "KORRALINE", "KORRAS", "2", "2010", "TOYOTA", "AVENSIS"));
		doThrow(new IllegalStateException("counting failed")).when(periodicInspectionService).inYear(2025);

		assertThatThrownBy(() -> inspectionImportService.importFile(secondFile)).hasMessage("counting failed");
		assertThat(allCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 2025, 10, 1, 1));
		assertThat(countInspections()).isEqualTo(1);
	}

	String row(String month, String type, String decision, String vehicleId, String firstRegYear, String make,
			String model) {
		return String.join(",", "BSN Auto OÜ", "MM", "0878", month, type, decision, "", vehicleId, firstRegYear, make,
				model, "M1", "SEDAAN");
	}

	Path file(String... rows) throws IOException {
		StringBuilder content = new StringBuilder(HEADER).append("\n");
		for (String row : rows) {
			content.append(row).append("\n");
		}
		return Files.writeString(tempDir.resolve("yv.csv"), content);
	}

	long countInspections() {
		return jdbcClient.sql("select count(*) from inspection").query(Long.class).single();
	}

	List<FailureCountRow> allCounts() {
		return jdbcClient.sql("select * from failure_count").query(FailureCountRow.class).list();
	}

	List<FamilyRow> allFamilies() {
		return jdbcClient.sql("select make, model, family, make_slug, family_slug from failure_count")
			.query(FamilyRow.class)
			.list();
	}

	record FailureCountRow(String make, String model, int inspectionYear, int vehicleAge, int vehicles,
			int failedVehicles) {
	}

	record FamilyRow(String make, String model, String family, String makeSlug, String familySlug) {
	}

}
