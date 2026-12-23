package ee.lemonindex.inspection.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import ee.lemonindex.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class FaultImportServiceTests {

	static final String HEADER = "ID,NIMETUS,TYYP,RIKKE_LIIK,VANEM_ID,VO,OV,EOV,KUVAMISE_JARJEKORD,ALGUS,LOPP,KOOD,"
			+ "KEHTIV_RIKE_ID";

	static final String VALID_ROW = "100103882,Kuulliigendis on lõtk.,NIMETUS,YLEVAATUS,100103879,E,J,E,3,"
			+ "2022-06-29 14:41:13,,5.3.4.3.,";

	@Autowired
	FaultImportService faultImportService;

	@Autowired
	JdbcClient jdbcClient;

	@TempDir
	Path tempDir;

	@BeforeEach
	void emptyTable() {
		jdbcClient.sql("truncate fault, inspection").update();
	}

	@Test
	void importsEveryRow() {
		long rows = faultImportService.importFile(sampleFile());

		assertThat(rows).isEqualTo(19);
		assertThat(countRows()).isEqualTo(19);
	}

	@Test
	void savesIdParentTypeCodeAndName() {
		faultImportService.importFile(sampleFile());

		FaultRow ballJoint = row(100103882);
		assertThat(ballJoint).isEqualTo(new FaultRow(100103882, "100103879", "NIMETUS", "5.3.4.3.",
				"Kuulliigendis on lõtk."));
	}

	@Test
	void savesAGroupWithoutParent() {
		faultImportService.importFile(sampleFile());

		FaultRow brakes = row(100103527);
		assertThat(brakes).isEqualTo(new FaultRow(100103527, null, "GRUPP", "1.", "PIDURISÜSTEEM"));
	}

	@Test
	void savesARowWithoutCode() throws IOException {
		String rowWithoutCode = VALID_ROW.replace(",5.3.4.3.,", ",,");

		faultImportService.importFile(file(List.of(HEADER, rowWithoutCode)));

		FaultRow withoutCode = row(100103882);
		assertThat(withoutCode.code()).isNull();
	}

	@Test
	void reimportingReplacesAllRows() throws IOException {
		faultImportService.importFile(sampleFile());

		faultImportService.importFile(file(List.of(HEADER, VALID_ROW)));

		assertThat(countRows()).isEqualTo(1);
	}

	@Test
	void rejectsAFileWithAWrongHeader() throws IOException {
		faultImportService.importFile(sampleFile());
		String headerWithNameAndTypeSwapped = HEADER.replace("NIMETUS,TYYP", "TYYP,NIMETUS");
		Path file = file(List.of(headerWithNameAndTypeSwapped, VALID_ROW));

		assertImportFailsAndChangesNothing(file, "Mismatched header column #2: expected \"NIMETUS\", actual \"TYYP\"");
	}

	@Test
	void rejectsAFileWithOnlyAHeader() throws IOException {
		faultImportService.importFile(sampleFile());
		Path file = file(List.of(HEADER));

		assertImportFailsAndChangesNothing(file, "has no rows");
	}

	@Test
	void rejectsARowWithoutId() throws IOException {
		faultImportService.importFile(sampleFile());
		String rowWithoutId = VALID_ROW.replace("100103882,", ",");
		Path file = file(List.of(HEADER, rowWithoutId));

		assertImportFailsAndChangesNothing(file, "\"ID\"", "line: 2");
	}

	@Test
	void rejectsARowWithoutName() throws IOException {
		faultImportService.importFile(sampleFile());
		String rowWithoutName = VALID_ROW.replace("Kuulliigendis on lõtk.", "");
		Path file = file(List.of(HEADER, rowWithoutName));

		assertImportFailsAndChangesNothing(file, "\"NIMETUS\"", "line: 2");
	}

	@Test
	void rejectsARowWithoutType() throws IOException {
		faultImportService.importFile(sampleFile());
		String rowWithoutType = VALID_ROW.replace(",NIMETUS,", ",,");
		Path file = file(List.of(HEADER, rowWithoutType));

		assertImportFailsAndChangesNothing(file, "\"TYYP\"", "line: 2");
	}

	@Test
	void rejectsAnInvalidId() throws IOException {
		faultImportService.importFile(sampleFile());
		String rowWithInvalidId = VALID_ROW.replace("100103882,", "abc,");
		Path file = file(List.of(HEADER, rowWithInvalidId));

		assertImportFailsAndChangesNothing(file, "from String \"abc\"", "line: 2");
	}

	@Test
	void rejectsTheSameIdTwice() throws IOException {
		faultImportService.importFile(sampleFile());
		Path file = file(List.of(HEADER, VALID_ROW, VALID_ROW));

		assertImportFailsAndChangesNothing(file, "fault_pkey");
	}

	@Test
	void rejectsARowWithTooManyValues() throws IOException {
		faultImportService.importFile(sampleFile());
		String rowWithExtraValue = VALID_ROW + ",X";
		Path file = file(List.of(HEADER, VALID_ROW, rowWithExtraValue));

		assertImportFailsAndChangesNothing(file, "Too many entries: expected at most 13", "line: 3");
	}

	void assertImportFailsAndChangesNothing(Path file, String... expectedMessageParts) {
		List<FaultRow> rowsBefore = allRows();

		assertThatThrownBy(() -> faultImportService.importFile(file)).hasMessageContainingAll(expectedMessageParts);
		assertThat(allRows()).containsExactlyInAnyOrderElementsOf(rowsBefore);
	}

	Path sampleFile() {
		try {
			return Path.of(getClass().getResource("/rike_sample.csv").toURI());
		}
		catch (URISyntaxException ex) {
			throw new IllegalStateException(ex);
		}
	}

	Path file(List<String> lines) throws IOException {
		StringBuilder content = new StringBuilder();
		for (String line : lines) {
			content.append(line).append("\n");
		}
		return Files.writeString(tempDir.resolve("rike.csv"), content);
	}

	long countRows() {
		return jdbcClient.sql("select count(*) from fault").query(Long.class).single();
	}

	List<FaultRow> allRows() {
		return jdbcClient.sql("select * from fault").query(FaultRow.class).list();
	}

	FaultRow row(int id) {
		return jdbcClient.sql("select * from fault where id = ?").param(id).query(FaultRow.class).single();
	}

	record FaultRow(int id, String parentId, String type, String code, String name) {
	}

}
