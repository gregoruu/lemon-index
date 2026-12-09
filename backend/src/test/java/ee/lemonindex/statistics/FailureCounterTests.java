package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Map;

import ee.lemonindex.inspection.PeriodicInspection;
import org.junit.jupiter.api.Test;

class FailureCounterTests {

	FailureCounter counter = new FailureCounter(2025);

	@Test
	void countsAPassedVehicle() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORRAS"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 0)));
	}

	@Test
	void countsKorduvaleAsFailed() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORDUVALE"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 1)));
	}

	@Test
	void countsSoitmiseksKolbmatuAsFailed() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "SOITMISEKS_KOLBMATU"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 1)));
	}

	@Test
	void countsKatkestatudAsFailed() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KATKESTATUD"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 1)));
	}

	@Test
	void countsAVehicleWithTwoPeriodicInspectionsOnce() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORDUVALE"));
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORRAS"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 1)));
	}

	@Test
	void countsAVehicleAsFailedWhenItsLaterInspectionFailed() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORRAS"));
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORDUVALE"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 1)));
	}

	@Test
	void countsDifferentCarsWithTheSameVehicleIdSeparately() {
		counter.add(new PeriodicInspection(5635, "GAZ", "69A", 1952, "KORRAS"));
		counter.add(new PeriodicInspection(5635, "BMW", "327", 1937, "KORDUVALE"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAge("GAZ", "69A", 73), new FailureCount(1, 0),
				new ModelAge("BMW", "327", 88), new FailureCount(1, 1)));
	}

	@Test
	void computesTheAgeAsInspectionYearMinusFirstRegistrationYear() {
		counter.add(new PeriodicInspection(1, "TOYOTA", "AVENSIS", 2015, "KORRAS"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("TOYOTA", "AVENSIS", 10), new FailureCount(1, 0)));
	}

	@Test
	void addsUpVehiclesOfTheSameModelAndAge() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORRAS"));
		counter.add(new PeriodicInspection(2, "VOLVO", "S60", 2015, "KORDUVALE"));
		counter.add(new PeriodicInspection(3, "VOLVO", "S60", 2015, "KORRAS"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(new ModelAge("VOLVO", "S60", 10), new FailureCount(3, 1)));
	}

	@Test
	void countsEachAgeOfAModelSeparately() {
		counter.add(new PeriodicInspection(1, "VOLVO", "S60", 2015, "KORRAS"));
		counter.add(new PeriodicInspection(2, "VOLVO", "S60", 2010, "KORDUVALE"));

		Map<ModelAge, FailureCount> counts = counter.countsByModelAndAge();

		assertThat(counts).isEqualTo(Map.of(
				new ModelAge("VOLVO", "S60", 10), new FailureCount(1, 0),
				new ModelAge("VOLVO", "S60", 15), new FailureCount(1, 1)));
	}

}
