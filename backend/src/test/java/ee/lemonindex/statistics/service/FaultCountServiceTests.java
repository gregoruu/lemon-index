package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.net.URISyntaxException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.service.FaultImportService;
import ee.lemonindex.inspection.service.InspectionImportService;
import ee.lemonindex.statistics.repository.FailureCountRow;
import ee.lemonindex.statistics.repository.FaultCountRow;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class FaultCountServiceTests {

	static final String HEADER = "TEHNOYLEVAATUSPUNKT,PUNKTI_KOOD,TOOTAJA,YV_KUUPAEV,YLEVAATUSLIIK,"
			+ "YLEVAATUSOTSUS,RIKKED,SOIDUK_ID,ESMANE_REG_AASTA,MARK,MUDEL,KATEGOORIA,KERETYYP";

	@Autowired
	InspectionImportService inspectionImportService;

	@Autowired
	FaultImportService faultImportService;

	@Autowired
	JdbcClient jdbcClient;

	@TempDir
	Path tempDir;

	@BeforeEach
	void emptyTablesAndImportFaults() throws URISyntaxException {
		jdbcClient.sql("truncate inspection, failure_count, fault_count, fault_count_total, fault").update();
		Path faultFile = Path.of(getClass().getResource("/rike_sample.csv").toURI());
		faultImportService.importFile(faultFile);
	}

	@Test
	void savesTheVehiclesWithFaultsOfAnImportedYear() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORDUVALE", "OV:100103882;OV:100104012", "1", "2015", "VOLVO", "S60"),
				row("2025-05", "KORRALINE", "KORDUVALE", "EOV:100104012", "2", "2015", "VOLVO", "S60"),
				row("2025-07", "KORRALINE", "KORRAS", "", "3", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4", 2),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4.5", 2),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "5", 1),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "5.3", 1));
	}

	@Test
	void leavesOutMinorFaults() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORRAS", "VO:100103788", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).isEmpty();
	}

	@Test
	void ignoresRepeatInspections() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO", "S60"),
				row("2025-04", "KORDUV", "KORDUVALE", "OV:100103882", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(file);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4", 1),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4.5", 1));
	}

	@Test
	void savesTheFamilyOfTheModelAndTheSlugs() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2012", "VOLKSWAGEN",
				"PASSAT VARIANT"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow passat = new FamilyRow("VOLKSWAGEN", "PASSAT VARIANT", "PASSAT", "volkswagen", "passat");
		assertThat(families).containsOnly(passat);
	}

	@Test
	void savesTheSlugOfTheCanonicalMake() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2018", "TESLA MOTORS",
				"MODEL S"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow modelS = new FamilyRow("TESLA MOTORS", "MODEL S", "MODEL S", "tesla", "model-s");
		assertThat(families).containsOnly(modelS);
	}

	@Test
	void savesTheFamilyFromTheExceptions() throws IOException {
		Path file = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2012", "OPEL",
				"ZAFIRA TOURER"));

		inspectionImportService.importFile(file);

		List<FamilyRow> families = allFamilies();
		FamilyRow zafira = new FamilyRow("OPEL", "ZAFIRA TOURER", "ZAFIRA", "opel", "zafira");
		assertThat(families).containsOnly(zafira);
	}

	@Test
	void reimportingAYearReplacesItsCounts() throws IOException {
		Path firstFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO", "S60"));
		inspectionImportService.importFile(firstFile);
		Path secondFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100103882", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(secondFile);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FaultCountRow("VOLVO", "S60", 2025, 10, "5", 1),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "5.3", 1));
	}

	@Test
	void importingAnotherYearKeepsItsCounts() throws IOException {
		Path fileFrom2024 = file(row("2024-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO",
				"S60"));
		inspectionImportService.importFile(fileFrom2024);
		Path fileFrom2025 = file(row("2025-03", "KORRALINE", "KORRAS", "", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(fileFrom2025);

		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FaultCountRow("VOLVO", "S60", 2024, 9, "4", 1),
				new FaultCountRow("VOLVO", "S60", 2024, 9, "4.5", 1));
	}

	@Test
	void savesTheTotalsOfAllModels() throws IOException {
		Path file = file(
				row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO", "S60"),
				row("2025-05", "KORRALINE", "KORDUVALE", "OV:100104012", "2", "2015", "TOYOTA", "AVENSIS"),
				row("2025-07", "KORRALINE", "KORDUVALE", "OV:100104012", "3", "2010", "TOYOTA", "AVENSIS"));

		inspectionImportService.importFile(file);

		assertThat(allTotals()).containsExactlyInAnyOrder(
				new FaultTotalRow(2025, "4", 10, 2),
				new FaultTotalRow(2025, "4.5", 10, 2),
				new FaultTotalRow(2025, "4", 15, 1),
				new FaultTotalRow(2025, "4.5", 15, 1));
	}

	@Test
	void reimportingAYearReplacesOnlyItsTotals() throws IOException {
		Path fileFrom2024 = file(row("2024-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO",
				"S60"));
		inspectionImportService.importFile(fileFrom2024);
		Path firstFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO", "S60"));
		inspectionImportService.importFile(firstFile);
		Path secondFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100103882", "1", "2015", "VOLVO", "S60"));

		inspectionImportService.importFile(secondFile);

		assertThat(allTotals()).containsExactlyInAnyOrder(
				new FaultTotalRow(2024, "4", 9, 1),
				new FaultTotalRow(2024, "4.5", 9, 1),
				new FaultTotalRow(2025, "5", 10, 1),
				new FaultTotalRow(2025, "5.3", 10, 1));
	}

	@Test
	void anUnknownFaultIdRollsBackTheImport() throws IOException {
		Path firstFile = file(row("2025-03", "KORRALINE", "KORDUVALE", "OV:100104012", "1", "2015", "VOLVO", "S60"));
		inspectionImportService.importFile(firstFile);
		Path secondFile = file(
				row("2025-03", "KORRALINE", "KORRAS", "", "1", "2015", "VOLVO", "S60"),
				row("2025-05", "KORRALINE", "KORDUVALE", "OV:100103882", "2", "2010", "TOYOTA", "AVENSIS"),
				row("2025-08", "KORRALINE", "KORDUVALE", "OV:999", "3", "2012", "BMW", "320D"));

		assertThatThrownBy(() -> inspectionImportService.importFile(secondFile)).hasMessageContaining("Fault id 999");
		assertThat(allCounts()).containsExactlyInAnyOrder(
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4", 1),
				new FaultCountRow("VOLVO", "S60", 2025, 10, "4.5", 1));
		assertThat(allFailureCounts()).containsExactly(new FailureCountRow("VOLVO", "S60", 1, 1));
		assertThat(allInspections()).containsExactly(new InspectionRow(1, "VOLVO", "S60", "KORDUVALE"));
	}

	String row(String month, String type, String decision, String faults, String vehicleId, String firstRegYear,
			String make, String model) {
		return String.join(",", "BSN Auto OÜ", "MM", "0878", month, type, decision, faults, vehicleId, firstRegYear,
				make, model, "M1", "SEDAAN");
	}

	Path file(String... rows) throws IOException {
		StringBuilder content = new StringBuilder(HEADER).append("\n");
		for (String row : rows) {
			content.append(row).append("\n");
		}
		return Files.writeString(tempDir.resolve("yv.csv"), content);
	}

	List<FaultCountRow> allCounts() {
		return jdbcClient.sql("""
				select make, model, inspection_year, vehicle_age, code, vehicles_with_fault
				from fault_count
				""").query(FaultCountRow.class).list();
	}

	List<FaultTotalRow> allTotals() {
		return jdbcClient.sql("select inspection_year, code, vehicle_age, vehicles_with_fault from fault_count_total")
			.query(FaultTotalRow.class)
			.list();
	}

	List<FailureCountRow> allFailureCounts() {
		return jdbcClient.sql("select make, model, vehicles, failed_vehicles from failure_count")
			.query(FailureCountRow.class)
			.list();
	}

	List<InspectionRow> allInspections() {
		return jdbcClient.sql("select vehicle_id, make, model, decision from inspection")
			.query(InspectionRow.class)
			.list();
	}

	List<FamilyRow> allFamilies() {
		return jdbcClient.sql("select make, model, family, make_slug, family_slug from fault_count")
			.query(FamilyRow.class)
			.list();
	}

	record FaultCountRow(String make, String model, int inspectionYear, int vehicleAge, String code,
			int vehiclesWithFault) {
	}

	record FaultTotalRow(int inspectionYear, String code, int vehicleAge, int vehiclesWithFault) {
	}

	record FailureCountRow(String make, String model, int vehicles, int failedVehicles) {
	}

	record InspectionRow(int vehicleId, String make, String model, String decision) {
	}

	record FamilyRow(String make, String model, String family, String makeSlug, String familySlug) {
	}

}
