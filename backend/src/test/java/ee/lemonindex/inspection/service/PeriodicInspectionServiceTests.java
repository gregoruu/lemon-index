package ee.lemonindex.inspection.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.model.FaultCode;
import ee.lemonindex.inspection.model.PeriodicInspection;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class PeriodicInspectionServiceTests {

	@Autowired
	PeriodicInspectionService periodicInspectionService;

	@Autowired
	JdbcClient jdbcClient;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate inspection, fault").update();
		insertFault(100103854, "100103799", "ALAMGRUPP", "5.3.");
		insertFault(100103882, "100103879", "NIMETUS", "5.3.4.3.");
		insertFault(100104012, "100104009", "NIMETUS", "4.5.2.2.");
		insertFault(100103788, "100103779", "NIMETUS", "6.2.10.5.");
	}

	@Test
	void readsAnInspection() {
		insertInspection("KORDUVALE", null);

		List<PeriodicInspection> inspections = inspectionsIn2025();

		PeriodicInspection volvo = new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORDUVALE", List.of());
		assertThat(inspections).containsExactly(volvo);
	}

	@Test
	void readsTheCodesOfMajorAndDangerousFaults() {
		insertInspection("KORDUVALE", "OV:100103882;EOV:100104012");

		List<PeriodicInspection> inspections = inspectionsIn2025();

		List<FaultCode> faults = inspections.getFirst().majorFaults();
		assertThat(faults).containsExactly(new FaultCode("5.3.4.3."), new FaultCode("4.5.2.2."));
	}

	@Test
	void leavesOutMinorFaults() {
		insertInspection("KORRAS", "VO:100103788;OV:100103882");

		List<PeriodicInspection> inspections = inspectionsIn2025();

		List<FaultCode> faults = inspections.getFirst().majorFaults();
		assertThat(faults).containsExactly(new FaultCode("5.3.4.3."));
	}

	@Test
	void readsTheCodeOfTheFaultItselfAndNotOfItsParent() {
		jdbcClient.sql("update fault set code = '4.' where id = 100103854").update();
		insertFault(100103855, "100103854", "NIMETUS", "5.3.9.1.");
		insertInspection("KORDUVALE", "OV:100103855");

		List<PeriodicInspection> inspections = inspectionsIn2025();

		List<FaultCode> faults = inspections.getFirst().majorFaults();
		assertThat(faults).containsExactly(new FaultCode("5.3.9.1."));
	}

	@Test
	void stopsAtAnUnknownFaultId() {
		insertInspection("KORDUVALE", "OV:100103882;OV:999");

		assertThatThrownBy(this::inspectionsIn2025)
			.hasMessage("Fault id 999 is not in the fault list. Import the fault file before the yearly files.");
	}

	@Test
	void stopsAtAnUnknownMinorFaultIdToo() {
		insertInspection("KORRAS", "VO:999");

		assertThatThrownBy(this::inspectionsIn2025)
			.hasMessage("Fault id 999 is not in the fault list. Import the fault file before the yearly files.");
	}

	List<PeriodicInspection> inspectionsIn2025() {
		try (Stream<PeriodicInspection> inspections = periodicInspectionService.inYear(2025)) {
			return inspections.toList();
		}
	}

	void insertFault(int id, String parentId, String type, String code) {
		jdbcClient.sql("""
				insert into fault (id, parent_id, type, code, name)
				values (:id, :parentId, :type, :code, 'name')
				""")
			.param("id", id)
			.param("parentId", parentId)
			.param("type", type)
			.param("code", code)
			.update();
	}

	void insertInspection(String decision, String faults) {
		LocalDate month = LocalDate.of(2025, 3, 1);
		jdbcClient.sql("""
				insert into inspection (inspection_month, inspection_type, decision, faults, vehicle_id,
				                        first_reg_year, make, model, category, body_type)
				values (:month, 'KORRALINE', :decision, :faults, 1, 2015, 'VOLVO', 'S60', 'M1', 'SEDAAN')
				""")
			.param("month", month)
			.param("decision", decision)
			.param("faults", faults)
			.update();
	}

}
