package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import ee.lemonindex.inspection.model.FaultCode;
import ee.lemonindex.inspection.model.PeriodicInspection;
import org.junit.jupiter.api.Test;

class FaultCounterTests {

	FaultCounter counter = new FaultCounter(2025);

	@Test
	void countsAVehicleUnderTheGroupAndSubgroupOfItsFault() {
		counter.add(inspection(1, "VOLVO", "S60", "4.7.1.2."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "4"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "4.7"), 1));
	}

	@Test
	void countsAVehicleOnceWhenItHasTwoFaultsInOneGroup() {
		counter.add(inspection(1, "VOLVO", "S60", "4.7.1.2.", "4.5.2.2."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "4"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "4.7"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "4.5"), 1));
	}

	@Test
	void countsAVehicleOnceWhenItHasTwoFaultsInOneSubgroup() {
		counter.add(inspection(1, "VOLVO", "S60", "5.3.4.3.", "5.3.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "5"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "5.3"), 1));
	}

	@Test
	void countsAVehicleOnceWhenTwoOfItsInspectionsHaveTheSameFault() {
		counter.add(inspection(1, "VOLVO", "S60", "1.4.1.1."));
		counter.add(inspection(1, "VOLVO", "S60", "1.4.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "1"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "1.4"), 1));
	}

	@Test
	void countsTheFaultsOfEveryPeriodicInspectionOfTheYear() {
		counter.add(inspection(1, "VOLVO", "S60", "1.4.1.1."));
		counter.add(inspection(1, "VOLVO", "S60", "2.1.3.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "1"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "1.4"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "2"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "2.1"), 1));
	}

	@Test
	void addsUpVehiclesOfTheSameModelAgeAndCode() {
		counter.add(inspection(1, "VOLVO", "S60", "2.1.3.1."));
		counter.add(inspection(2, "VOLVO", "S60", "2.1.3.2."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "2"), 2,
				new ModelAgeCode("VOLVO", "S60", 10, "2.1"), 2));
	}

	@Test
	void countsDifferentCarsWithTheSameVehicleIdSeparately() {
		counter.add(inspection(5635, "VOLVO", "S60", "2.1.3.1."));
		counter.add(inspection(5635, "BMW", "320D", "2.1.3.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAgeCode("VOLVO", "S60", 10, "2"), 1,
				new ModelAgeCode("VOLVO", "S60", 10, "2.1"), 1,
				new ModelAgeCode("BMW", "320D", 10, "2"), 1,
				new ModelAgeCode("BMW", "320D", 10, "2.1"), 1));
	}

	@Test
	void countsNothingForAVehicleWithoutMajorFaults() {
		counter.add(inspection(1, "VOLVO", "S60"));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEmpty();
	}

	@Test
	void countsGroupZero() {
		counter.add(inspection(1, "VOLVO", "S60", "0.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).containsKeys(new ModelAgeCode("VOLVO", "S60", 10, "0"));
	}

	@Test
	void countsGroupEight() {
		counter.add(inspection(1, "VOLVO", "S60", "8.2.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).containsKeys(new ModelAgeCode("VOLVO", "S60", 10, "8"));
	}

	@Test
	void leavesOutGroupNine() {
		counter.add(inspection(1, "VOLVO", "S60", "9.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEmpty();
	}

	@Test
	void leavesOutGroupTwelve() {
		counter.add(inspection(1, "VOLVO", "S60", "12.1.1."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEmpty();
	}

	@Test
	void leavesOutCodesWithoutAGroup() {
		counter.add(inspection(1, "VOLVO", "S60", "T1.1.17.6."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEmpty();
	}

	@Test
	void countsOnlyTheGroupOfAFaultWithoutSubgroup() {
		counter.add(inspection(1, "VOLVO", "S60", "4."));

		Map<ModelAgeCode, Integer> counts = counter.countsByModelAgeAndCode();

		assertThat(counts).isEqualTo(Map.of(new ModelAgeCode("VOLVO", "S60", 10, "4"), 1));
	}

	PeriodicInspection inspection(int vehicleId, String make, String model, String... codes) {
		List<FaultCode> majorFaults = new ArrayList<>();
		for (String code : codes) {
			FaultCode faultCode = new FaultCode(code);
			majorFaults.add(faultCode);
		}
		return new PeriodicInspection(vehicleId, make, model, 2015, "KORDUVALE", majorFaults);
	}

}
