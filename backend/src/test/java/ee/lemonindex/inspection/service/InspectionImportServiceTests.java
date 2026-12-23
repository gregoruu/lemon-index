package ee.lemonindex.inspection.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.awaitility.Awaitility.await;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDate;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.model.InspectionYearImported;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.event.ApplicationEvents;
import org.springframework.test.context.event.RecordApplicationEvents;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
@RecordApplicationEvents
class InspectionImportServiceTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP";

	static final String VALID_ROW = "BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60,M1,SEDAAN";

	@Autowired
	InspectionImportService inspectionImportService;

	@Autowired
	FaultImportService faultImportService;

	@Autowired
	JdbcClient jdbcClient;

	@Autowired
	TransactionTemplate transactionTemplate;

	@Autowired
	ApplicationEvents events;

	@TempDir
	Path tempDir;

	@BeforeEach
	void emptyTableAndImportFaults() {
		jdbcClient.sql("truncate inspection").update();
		faultImportService.importFile(resource("/rike_sample.csv"));
	}

	@Test
	void importsOnlyPassengerCars() {
		ImportResult result = inspectionImportService.importFile(sampleFile());

		assertThat(result).isEqualTo(new ImportResult(2025, 20, 13));
		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void convertsValues() {
		inspectionImportService.importFile(sampleFile());

		assertThat(row(4)).isEqualTo(new InspectionRow(LocalDate.of(2025, 10, 1), "KORRALINE", "KORDUVALE",
				"OV:100103882;OV:100104012", 4, 2002, "VOLVO", "S60", "M1", "SEDAAN"));
		assertThat(row(6)).isEqualTo(new InspectionRow(LocalDate.of(2025, 1, 1), "KORRALINE", "KORRAS", null, 6,
				2008, "SKODA", "OCTAVIA", "M1", null));
	}

	@Test
	void quotedEmptyValuesAreStoredAsNull() throws IOException {
		inspectionImportService.importFile(file(List.of(HEADER,
				"BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,\"\",1,2002,VOLVO,S60,M1,\"\"")));

		assertThat(row(1)).isEqualTo(new InspectionRow(LocalDate.of(2025, 10, 1), "KORRALINE", "KORRAS", null, 1,
				2002, "VOLVO", "S60", "M1", null));
	}

	@Test
	void savesARowThatHasOnlyMonthAndCategory() throws IOException {
		inspectionImportService.importFile(file(List.of(HEADER, ",,,2025-10,,,,,,,,M1,")));

		assertThat(allRows()).containsExactly(new InspectionRow(LocalDate.of(2025, 10, 1), null, null, null, null,
				null, null, null, "M1", null));
	}

	@Test
	void importsAFileWithCrlfLineEndings() throws IOException {
		String rowWithoutBodyType = "Tähva OÜ,HA,0904,2025-02,KORRALINE,KORRAS,,2,2017,FORD,FOCUS,M1,";
		Path file = file(List.of(HEADER, VALID_ROW, rowWithoutBodyType), "\r\n");

		ImportResult result = inspectionImportService.importFile(file);

		assertThat(result).isEqualTo(new ImportResult(2025, 2, 2));
		assertThat(row(1)).isEqualTo(new InspectionRow(LocalDate.of(2025, 10, 1), "KORRALINE", "KORRAS", null, 1,
				2002, "VOLVO", "S60", "M1", "SEDAAN"));
		assertThat(row(2)).isEqualTo(new InspectionRow(LocalDate.of(2025, 2, 1), "KORRALINE", "KORRAS", null, 2,
				2017, "FORD", "FOCUS", "M1", null));
	}

	@Test
	void reimportingAYearReplacesItsRows() {
		inspectionImportService.importFile(sampleFile());
		inspectionImportService.importFile(sampleFile());

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void aSecondImportOfTheSameYearWaitsForTheFirst() throws Exception {
		CountDownLatch releaseFirstImport = new CountDownLatch(1);
		try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
			try {
				Future<?> firstImport = startImportThatStaysOpen(executor, releaseFirstImport);
				Future<ImportResult> secondImport = executor.submit(() -> inspectionImportService.importFile(sampleFile()));
				waitUntilBlockedOrDone(secondImport);
				releaseFirstImport.countDown();
				firstImport.get(10, TimeUnit.SECONDS);
				secondImport.get(10, TimeUnit.SECONDS);
			}
			finally {
				releaseFirstImport.countDown();
			}
		}

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void plainReadsAreNotBlockedDuringAnImport() {
		CountDownLatch releaseImport = new CountDownLatch(1);
		try (ExecutorService executor = Executors.newSingleThreadExecutor()) {
			try {
				startImportThatStaysOpen(executor, releaseImport);

				long rowsSeen = countRowsWithoutWaitingForLocks();

				assertThat(rowsSeen).isZero();
			}
			finally {
				releaseImport.countDown();
			}
		}
	}

	@Test
	void importingAnotherYearKeepsOtherYears() throws IOException {
		inspectionImportService.importFile(sampleFile());

		ImportResult result = inspectionImportService.importFile(file(List.of(HEADER,
				"BSN Auto OÜ,MM,0878,2024-03,KORRALINE,KORRAS,,1,2010,TOYOTA,AVENSIS,M1,UNIVERSAAL",
				"BSN Auto OÜ,MM,0878,2024-12,KORRALINE,KORRAS,,2,2012,FORD,FOCUS,M1,LUUKPÄRA")));

		assertThat(result.year()).isEqualTo(2024);
		assertThat(countRows(2024)).isEqualTo(2);
		assertThat(countRows(2025)).isEqualTo(13);

		inspectionImportService.importFile(sampleFile());

		assertThat(countRows(2024)).isEqualTo(2);
		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void publishesTheImportedYear() {
		inspectionImportService.importFile(sampleFile());

		assertThat(events.stream(InspectionYearImported.class)).containsExactly(new InspectionYearImported(2025));
	}

	@Test
	void doesNotPublishAnEventWhenTheImportFails() throws IOException {
		String vanRow = VALID_ROW.replace(",M1,", ",N1,");
		Path file = file(List.of(HEADER, vanRow));

		assertThatThrownBy(() -> inspectionImportService.importFile(file)).hasMessageContaining("has no M1 or M1G rows");
		assertThat(events.stream(InspectionYearImported.class)).isEmpty();
	}

	@Test
	void rejectsAFileWithAWrongHeader() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String headerWithMakeAndModelSwapped = HEADER.replace("MARK,MUDEL", "MUDEL,MARK");
		Path file = file(List.of(headerWithMakeAndModelSwapped, VALID_ROW));

		assertImportFailsAndChangesNothing(file, "Mismatched header column #10: expected \"MARK\", actual \"MUDEL\"");
	}

	@Test
	void rejectsAnEmptyFile() throws IOException {
		inspectionImportService.importFile(sampleFile());
		Path file = file(List.of());

		assertImportFailsAndChangesNothing(file, "Missing header column #1, expecting \"TEHNOYLEVAATUSPUNKT\"");
	}

	@Test
	void rejectsAFileWithOnlyAHeader() throws IOException {
		inspectionImportService.importFile(sampleFile());
		Path file = file(List.of(HEADER));

		assertImportFailsAndChangesNothing(file, "has no rows");
	}

	@Test
	void rejectsAFileWithTwoYears() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowFrom2024 = VALID_ROW.replace("2025-10", "2024-12");
		Path file = file(List.of(HEADER, VALID_ROW, rowFrom2024));

		assertImportFailsAndChangesNothing(file, "has rows from years 2025 and 2024");
	}

	@Test
	void rejectsAnInvalidFirstRegistrationYear() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowWithInvalidYear = VALID_ROW.replace(",2002,", ",abc,");
		Path file = file(List.of(HEADER, rowWithInvalidYear));

		assertImportFailsAndChangesNothing(file, "from String \"abc\"", "line: 2");
	}

	@Test
	void rejectsAnInvalidMonth() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowWithInvalidMonth = VALID_ROW.replace("2025-10", "abc-10");
		Path file = file(List.of(HEADER, rowWithInvalidMonth));

		assertImportFailsAndChangesNothing(file, "Text 'abc-10' could not be parsed", "line: 2");
	}

	@Test
	void rejectsARowWithoutMonth() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowWithoutMonth = VALID_ROW.replace("2025-10", "");
		Path file = file(List.of(HEADER, VALID_ROW, rowWithoutMonth));

		assertImportFailsAndChangesNothing(file, "Invalid `null` value encountered for property \"YV_KUUPAEV\"", "line: 3");
	}

	@Test
	void rejectsAFileWithoutPassengerCars() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String vanRow = VALID_ROW.replace(",M1,", ",N1,");
		Path file = file(List.of(HEADER, vanRow));

		assertImportFailsAndChangesNothing(file, "has no M1 or M1G rows");
	}

	@Test
	void rejectsARowWithTooFewValues() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String lineWithOneValue = "\\.";
		String rowFromNovember = VALID_ROW.replace("2025-10", "2025-11");
		Path file = file(List.of(HEADER, VALID_ROW, lineWithOneValue, rowFromNovember));

		assertImportFailsAndChangesNothing(file, "Not enough column values: expected 13, found 1");
	}

	@Test
	void rejectsARowWithTooManyValues() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowWithExtraValue = VALID_ROW + ",X";
		Path file = file(List.of(HEADER, VALID_ROW, rowWithExtraValue));

		assertImportFailsAndChangesNothing(file, "Too many entries: expected at most 13", "line: 3");
	}

	@Test
	void rejectsARowShiftedByAnUnquotedCommaWhenItsLastValueIsEmpty() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String shiftedRow = "BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60, R-DESIGN,M1,";
		Path file = file(List.of(HEADER, VALID_ROW, shiftedRow));

		assertImportFailsAndChangesNothing(file, "Too many entries: expected at most 13", "line: 3");
	}

	@Test
	void rejectsAnUnclosedQuote() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String rowWithUnclosedQuote = VALID_ROW.replace(",MM,", ",\"MM,");
		Path file = file(List.of(HEADER, VALID_ROW, rowWithUnclosedQuote));

		assertImportFailsAndChangesNothing(file, "Missing closing quote for value");
	}

	@Test
	void rejectsAFileThatIsNotUtf8() throws IOException {
		inspectionImportService.importFile(sampleFile());
		String content = HEADER + "\n" + VALID_ROW + "\n";
		byte[] latin1Content = content.getBytes(StandardCharsets.ISO_8859_1);
		Path file = tempDir.resolve("yv.csv");
		Files.write(file, latin1Content);

		assertImportFailsAndChangesNothing(file, file + ": ", "does not look like UTF-8");
	}

	void assertImportFailsAndChangesNothing(Path file, String... expectedMessageParts) {
		List<InspectionRow> rowsBefore = allRows();

		assertThatThrownBy(() -> inspectionImportService.importFile(file)).hasMessageContainingAll(expectedMessageParts);
		assertThat(allRows()).containsExactlyInAnyOrderElementsOf(rowsBefore);
	}

	Path sampleFile() {
		return resource("/yv_2025_sample.csv");
	}

	Path resource(String name) {
		try {
			return Path.of(getClass().getResource(name).toURI());
		}
		catch (URISyntaxException ex) {
			throw new IllegalStateException(ex);
		}
	}

	Path file(List<String> lines) throws IOException {
		return file(lines, "\n");
	}

	Path file(List<String> lines, String lineSeparator) throws IOException {
		StringBuilder content = new StringBuilder();
		for (String line : lines) {
			content.append(line).append(lineSeparator);
		}
		return Files.writeString(tempDir.resolve("yv.csv"), content);
	}

	long countRows(int year) {
		return jdbcClient.sql("select count(*) from inspection where extract(year from inspection_month) = ?")
			.param(year)
			.query(Long.class)
			.single();
	}

	Future<?> startImportThatStaysOpen(ExecutorService executor, CountDownLatch release) {
		CountDownLatch imported = new CountDownLatch(1);
		Future<?> openImport = executor.submit(() -> importInOpenTransaction(imported, release));
		awaitLatch(imported, Duration.ofSeconds(10));
		return openImport;
	}

	void importInOpenTransaction(CountDownLatch imported, CountDownLatch release) {
		transactionTemplate.executeWithoutResult(status -> {
			inspectionImportService.importFile(sampleFile());
			imported.countDown();
			awaitLatch(release, Duration.ofSeconds(30));
		});
	}

	void waitUntilBlockedOrDone(Future<?> importInProgress) {
		await().atMost(Duration.ofSeconds(10))
			.pollInterval(Duration.ofMillis(50))
			.until(() -> importInProgress.isDone() || pendingLocksOnInspection() > 0);
	}

	long countRowsWithoutWaitingForLocks() {
		return transactionTemplate.execute(status -> {
			jdbcClient.sql("set local lock_timeout = '2s'").update();
			return jdbcClient.sql("select count(*) from inspection").query(Long.class).single();
		});
	}

	long pendingLocksOnInspection() {
		return jdbcClient.sql("""
				select count(*) from pg_locks
				where relation = 'inspection'::regclass and not granted
				""").query(Long.class).single();
	}

	static void awaitLatch(CountDownLatch latch, Duration timeout) {
		try {
			assertThat(latch.await(timeout.toMillis(), TimeUnit.MILLISECONDS)).as("latch released in time").isTrue();
		}
		catch (InterruptedException ex) {
			Thread.currentThread().interrupt();
			throw new IllegalStateException(ex);
		}
	}

	List<InspectionRow> allRows() {
		return jdbcClient.sql("select * from inspection").query(InspectionRow.class).list();
	}

	InspectionRow row(int vehicleId) {
		return jdbcClient.sql("select * from inspection where vehicle_id = ?")
			.param(vehicleId)
			.query(InspectionRow.class)
			.single();
	}

	record InspectionRow(LocalDate inspectionMonth, String inspectionType, String decision, String faults,
			Integer vehicleId, Integer firstRegYear, String make, String model, String category, String bodyType) {
	}

}
