package ee.lemonindex.ingestion;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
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
	void reimportingAYearReplacesItsRows() {
		importer.importFile(sampleFile());
		importer.importFile(sampleFile());

		assertThat(countRows(2025)).isEqualTo(13);
	}

	@Test
	void importingAnotherYearKeepsOtherYears() throws IOException {
		importer.importFile(sampleFile());

		ImportResult result = importer.importFile(file(HEADER,
				"BSN Auto OÜ,MM,0878,2024-03,KORRALINE,KORRAS,,1,2010,TOYOTA,AVENSIS,M1,UNIVERSAAL",
				"BSN Auto OÜ,MM,0878,2024-04,KORRALINE,KORRAS,,2,2012,FORD,FOCUS,M1,LUUKPÄRA"));

		assertThat(result.year()).isEqualTo(2024);
		assertThat(countRows(2024)).isEqualTo(2);
		assertThat(countRows(2025)).isEqualTo(13);
	}

	Path sampleFile() {
		try {
			return Path.of(getClass().getResource("/yv_2025_sample.csv").toURI());
		}
		catch (URISyntaxException ex) {
			throw new IllegalStateException(ex);
		}
	}

	Path file(String... lines) throws IOException {
		return Files.write(tempDir.resolve("yv.csv"), List.of(lines));
	}

	long countRows(int year) {
		return jdbcClient.sql("select count(*) from inspection where extract(year from inspection_month) = ?")
			.param(year)
			.query(Long.class)
			.single();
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
