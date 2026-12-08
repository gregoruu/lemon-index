package ee.lemonindex.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.awaitility.Awaitility.await;
import static org.junit.jupiter.params.provider.Arguments.arguments;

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
import java.util.stream.Stream;

import ee.lemonindex.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class InspectionImporterTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP";

	@Autowired
	InspectionImporter importer;

	@Autowired
	JdbcClient jdbcClient;

	@Autowired
	TransactionTemplate transactionTemplate;

	@TempDir
	Path tempDir;

	@BeforeEach
	void emptyTable() {
		jdbcClient.sql("truncate inspection").update();
	}

	@Test
	void importsOnlyPassengerCars() {
		ImportResult result = importer.importFile(sampleFile());

		assertThat(result).isEqualTo(new ImportResult(2025, 20, 13));
		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void convertsValues() {
		importer.importFile(sampleFile());

		assertThat(row(4)).isEqualTo(new InspectionRow(LocalDate.of(2025, 10, 1), "KORRALINE", "KORDUVALE",
				"OV:100103882;OV:100104012", 4, (short) 2002, "VOLVO", "S60", "M1", "SEDAAN"));
		assertThat(row(6)).isEqualTo(new InspectionRow(LocalDate.of(2025, 1, 1), "KORRALINE", "KORRAS", null, 6,
				(short) 2008, "SKODA", "OCTAVIA", "M1", null));
	}

	@Test
	void quotedEmptyValuesAreStoredAsNull() throws IOException {
		importer.importFile(file(List.of(HEADER,
				"BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,\"\",1,2002,VOLVO,S60,M1,\"\"")));

		assertThat(row(1)).isEqualTo(new InspectionRow(LocalDate.of(2025, 10, 1), "KORRALINE", "KORRAS", null, 1,
				(short) 2002, "VOLVO", "S60", "M1", null));
	}

	@Test
	void savesARowThatHasOnlyMonthAndCategory() throws IOException {
		importer.importFile(file(List.of(HEADER, ",,,2025-10,,,,,,,,M1,")));

		assertThat(allRows()).containsExactly(new InspectionRow(LocalDate.of(2025, 10, 1), null, null, null, null,
				null, null, null, "M1", null));
	}

	@Test
	void rejectsAFileThatIsNotUtf8() throws IOException {
		String latin1 = HEADER + "\nBSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60,M1,SEDAAN\n";
		Path file = Files.write(tempDir.resolve("yv.csv"), latin1.getBytes(StandardCharsets.ISO_8859_1));

		assertThatThrownBy(() -> importer.importFile(file))
			.hasMessageContaining("invalid byte sequence for encoding \"UTF8\"");
	}

	@Test
	void reimportingAYearReplacesItsRows() {
		importer.importFile(sampleFile());
		importer.importFile(sampleFile());

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void concurrentImportsOfTheSameYearDoNotDuplicateRows() throws Exception {
		CountDownLatch firstImported = new CountDownLatch(1);
		CountDownLatch releaseFirst = new CountDownLatch(1);
		try (ExecutorService executor = Executors.newFixedThreadPool(2)) {
			Future<?> first = executor.submit(() -> transactionTemplate.executeWithoutResult(status -> {
				importer.importFile(sampleFile());
				firstImported.countDown();
				awaitLatch(releaseFirst, Duration.ofSeconds(30));
			}));
			try {
				awaitLatch(firstImported, Duration.ofSeconds(10));
				Long rowsSeenByAReader = transactionTemplate.execute(status -> {
					jdbcClient.sql("set local lock_timeout = '2s'").update();
					return jdbcClient.sql("select count(*) from inspection").query(Long.class).single();
				});
				assertThat(rowsSeenByAReader).as("rows seen by a plain read during the first import").isZero();
				Future<ImportResult> second = executor.submit(() -> importer.importFile(sampleFile()));
				await().atMost(Duration.ofSeconds(10))
					.pollInterval(Duration.ofMillis(50))
					.until(() -> second.isDone() || pendingLocksOnInspection() > 0);
				releaseFirst.countDown();
				first.get(10, TimeUnit.SECONDS);
				second.get(10, TimeUnit.SECONDS);
			}
			finally {
				releaseFirst.countDown();
			}
		}

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void importingAnotherYearKeepsOtherYears() throws IOException {
		importer.importFile(sampleFile());

		ImportResult result = importer.importFile(file(List.of(HEADER,
				"BSN Auto OÜ,MM,0878,2024-03,KORRALINE,KORRAS,,1,2010,TOYOTA,AVENSIS,M1,UNIVERSAAL",
				"BSN Auto OÜ,MM,0878,2024-12,KORRALINE,KORRAS,,2,2012,FORD,FOCUS,M1,LUUKPÄRA")));

		assertThat(result.year()).isEqualTo(2024);
		assertThat(countRows(2024)).isEqualTo(2);
		assertThat(countRows(2025)).isEqualTo(13);

		importer.importFile(sampleFile());

		assertThat(countRows(2024)).isEqualTo(2);
		assertThat(countRows(2025)).isEqualTo(13);
	}

	@ParameterizedTest(name = "{0}")
	@MethodSource("invalidFiles")
	void failedImportChangesNothing(String problem, List<String> lines, String expectedError) throws IOException {
		importer.importFile(sampleFile());
		List<InspectionRow> before = allRows();
		Path file = file(lines);

		assertThatThrownBy(() -> importer.importFile(file)).hasMessageContaining(expectedError);
		assertThat(allRows()).containsExactlyInAnyOrderElementsOf(before);
	}

	@Test
	void rejectsAnEndOfDataLineWithCrlfLineEndings() throws IOException {
		importer.importFile(sampleFile());
		List<InspectionRow> before = allRows();
		String row = "BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60,M1,SEDAAN";
		Path file = file(List.of(HEADER, row, "\\.", row.replace("2025-10", "2025-11")), "\r\n");

		assertThatThrownBy(() -> importer.importFile(file)).hasMessageContaining("line 3 is \\.");
		assertThat(allRows()).containsExactlyInAnyOrderElementsOf(before);
	}

	static Stream<Arguments> invalidFiles() {
		String row = "BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60,M1,SEDAAN";
		return Stream.of(
				arguments("wrong header", List.of(HEADER.replace("MARK,MUDEL", "MUDEL,MARK"), row),
						"column name mismatch in header line"),
				arguments("empty file", List.of(), "wrong number of fields in header line"),
				arguments("header only", List.of(HEADER), "has no rows"),
				arguments("two years", List.of(HEADER, row, row.replace("2025-10", "2024-12")),
						"must have rows from exactly one year, found [2024, 2025]"),
				arguments("missing month", List.of(HEADER, row, row.replace("2025-10", "")),
						"1 rows have no YV_KUUPAEV"),
				arguments("no passenger cars", List.of(HEADER, row.replace(",M1,", ",N1,")),
						"has no M1 or M1G rows"),
				arguments("abc as first registration year", List.of(HEADER, row.replace("2002", "abc")),
						"invalid input syntax for type smallint: \"abc\""),
				arguments("abc as inspection year", List.of(HEADER, row.replace("2025-10", "abc-10")),
						"invalid input syntax for type date: \"abc-10-01\""),
				arguments("end-of-data line", List.of(HEADER, row, "\\.", row.replace("2025-10", "2025-11")),
						"line 3 is \\."));
	}

	Path sampleFile() {
		try {
			return Path.of(getClass().getResource("/yv_2025_sample.csv").toURI());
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
			Integer vehicleId, Short firstRegYear, String make, String model, String category, String bodyType) {
	}

}
