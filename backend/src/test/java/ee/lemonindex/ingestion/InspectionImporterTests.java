package ee.lemonindex.ingestion;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.junit.jupiter.params.provider.Arguments.arguments;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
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

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class InspectionImporterTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP";

	@Autowired
	InspectionImporter importer;

	@Autowired
	JdbcClient jdbcClient;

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
	void reimportingAYearReplacesItsRows() {
		importer.importFile(sampleFile());
		importer.importFile(sampleFile());

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void importingAnotherYearKeepsOtherYears() throws IOException {
		importer.importFile(sampleFile());

		ImportResult result = importer.importFile(file(List.of(HEADER,
				"BSN Auto OÜ,MM,0878,2024-03,KORRALINE,KORRAS,,1,2010,TOYOTA,AVENSIS,M1,UNIVERSAAL",
				"BSN Auto OÜ,MM,0878,2024-04,KORRALINE,KORRAS,,2,2012,FORD,FOCUS,M1,LUUKPÄRA")));

		assertThat(result.year()).isEqualTo(2024);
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

	static Stream<Arguments> invalidFiles() {
		String row = "BSN Auto OÜ,MM,0878,2025-10,KORRALINE,KORRAS,,1,2002,VOLVO,S60,M1,SEDAAN";
		return Stream.of(
				arguments("wrong header", List.of(HEADER.replace("MARK,MUDEL", "MUDEL,MARK"), row),
						"column name mismatch in header line"),
				arguments("empty file", List.of(), "wrong number of fields in header line"),
				arguments("header only", List.of(HEADER), "has no rows"),
				arguments("two years", List.of(HEADER, row, row.replace("2025-10", "2024-12")),
						"must have rows from exactly one year, found [2024, 2025]"),
				arguments("abc as first registration year", List.of(HEADER, row.replace("2002", "abc")),
						"invalid input syntax for type smallint: \"abc\""),
				arguments("abc as inspection year", List.of(HEADER, row.replace("2025-10", "abc-10")),
						"invalid input syntax for type date: \"abc-10-01\""),
				arguments("end-of-data line", List.of(HEADER, row, "\\.", row.replace("2025-10", "2025-11")),
						"line 3 is \\."),
				arguments("quoted empty make", List.of(HEADER, row.replace("VOLVO", "\"\"")),
						"null value in column \"make\""));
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
		return Files.write(tempDir.resolve("yv.csv"), lines);
	}

	long countRows(int year) {
		return jdbcClient.sql("select count(*) from inspection where extract(year from inspection_month) = ?")
			.param(year)
			.query(Long.class)
			.single();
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
			int vehicleId, short firstRegYear, String make, String model, String category, String bodyType) {
	}

}
