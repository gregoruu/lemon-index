package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.util.List;

import org.junit.jupiter.api.Test;

class FaultGroupCalculatorTests {

	@Test
	void givesOneEntryForEachGroupFromZeroToEight() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 10));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> noFaults = List.of();

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, noFaults, noFaults);

		assertThat(faultGroups).extracting(FaultGroup::code)
			.containsExactlyInAnyOrder("0", "1", "2", "3", "4", "5", "6", "7", "8");
	}

	@Test
	void countsTheVehiclesWithAFaultInTheGroup() {
		List<AgeCount> counts = List.of(new AgeCount(8, 60, 6), new AgeCount(9, 40, 4));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> faultCounts = List.of(new CodeAgeCount("4", 8, 12), new CodeAgeCount("4", 9, 8));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, faultCounts, faultCounts);

		FaultGroup lights = group(faultGroups, "4");
		assertThat(lights.vehiclesWithFault()).isEqualTo(20L);
		assertThat(lights.share()).isCloseTo(0.2, within(1e-9));
	}

	@Test
	void givesTheVehiclesOfTheShownBands() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 99, 9), new AgeCount(8, 200, 10),
				new AgeCount(12, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 100),
				new AgeCount(12, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> faultCounts = List.of(new CodeAgeCount("1", 8, 5), new CodeAgeCount("1.4", 8, 5));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, faultCounts,
				faultCounts);

		FaultGroup brakes = group(faultGroups, "1");
		FaultSubgroup parkingBrake = brakes.subgroups().getFirst();
		assertThat(brakes.vehicles()).isEqualTo(300L);
		assertThat(parkingBrake.vehicles()).isEqualTo(300L);
	}

	@Test
	void averageShareIsThatOfTheAverageCarOfTheSameAge() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> modelFaultCounts = List.of(new CodeAgeCount("1", 4, 10), new CodeAgeCount("1", 8, 20));
		List<CodeAgeCount> allFaultCounts = List.of(new CodeAgeCount("1", 4, 100), new CodeAgeCount("1", 8, 300));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, modelFaultCounts,
				allFaultCounts);

		FaultGroup brakes = group(faultGroups, "1");
		assertThat(brakes.share()).isCloseTo(30.0 / 300, within(1e-9));
		assertThat(brakes.averageShare()).isCloseTo(50.0 / 300, within(1e-9));
	}

	@Test
	void givesByarsIntervalOfTheRatioTimesTheAverageShare() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> modelFaultCounts = List.of(new CodeAgeCount("1", 4, 10), new CodeAgeCount("1", 8, 20));
		List<CodeAgeCount> allFaultCounts = List.of(new CodeAgeCount("1", 4, 100), new CodeAgeCount("1", 8, 300));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, modelFaultCounts,
				allFaultCounts);

		FaultGroup brakes = group(faultGroups, "1");
		double averageShare = 50.0 / 300;
		assertThat(brakes.lower()).isCloseTo(0.404736 * averageShare, within(1e-6));
		assertThat(brakes.upper()).isCloseTo(0.856572 * averageShare, within(1e-6));
	}

	@Test
	void countsOnlyTheShownBands() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 99, 9), new AgeCount(8, 100, 10));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 100));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> modelFaultCounts = List.of(new CodeAgeCount("2", 4, 50), new CodeAgeCount("2", 8, 5));
		List<CodeAgeCount> allFaultCounts = List.of(new CodeAgeCount("2", 4, 900), new CodeAgeCount("2", 8, 100));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, modelFaultCounts,
				allFaultCounts);

		FaultGroup steering = group(faultGroups, "2");
		assertThat(steering.vehiclesWithFault()).isEqualTo(5L);
		assertThat(steering.share()).isCloseTo(0.05, within(1e-9));
		assertThat(steering.averageShare()).isCloseTo(0.1, within(1e-9));
	}

	@Test
	void sortsTheGroupsByShareHighestFirst() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 10));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> faultCounts = List.of(new CodeAgeCount("1", 8, 5), new CodeAgeCount("4", 8, 9),
				new CodeAgeCount("8", 8, 7));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, faultCounts, faultCounts);

		assertThat(faultGroups).extracting(FaultGroup::code)
			.containsExactly("4", "8", "1", "0", "2", "3", "5", "6", "7");
	}

	@Test
	void putsEachSubgroupUnderItsGroup() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 10));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> faultCounts = List.of(new CodeAgeCount("1", 8, 5), new CodeAgeCount("1.4", 8, 5),
				new CodeAgeCount("4", 8, 3), new CodeAgeCount("4.1", 8, 3));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, faultCounts, faultCounts);

		FaultGroup brakes = group(faultGroups, "1");
		FaultGroup lights = group(faultGroups, "4");
		assertThat(brakes.subgroups()).extracting(FaultSubgroup::code).containsExactly("1.4");
		assertThat(lights.subgroups()).extracting(FaultSubgroup::code).containsExactly("4.1");
	}

	@Test
	void givesTheSharesOfASubgroup() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> modelFaultCounts = List.of(new CodeAgeCount("1", 4, 10), new CodeAgeCount("1.4", 4, 10),
				new CodeAgeCount("1", 8, 20), new CodeAgeCount("1.4", 8, 20));
		List<CodeAgeCount> allFaultCounts = List.of(new CodeAgeCount("1", 4, 100), new CodeAgeCount("1.4", 4, 100),
				new CodeAgeCount("1", 8, 300), new CodeAgeCount("1.4", 8, 300));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, modelFaultCounts,
				allFaultCounts);

		FaultSubgroup parkingBrake = group(faultGroups, "1").subgroups().getFirst();
		double averageShare = 50.0 / 300;
		assertThat(parkingBrake.vehiclesWithFault()).isEqualTo(30L);
		assertThat(parkingBrake.share()).isCloseTo(0.1, within(1e-9));
		assertThat(parkingBrake.averageShare()).isCloseTo(averageShare, within(1e-9));
		assertThat(parkingBrake.lower()).isCloseTo(0.404736 * averageShare, within(1e-6));
		assertThat(parkingBrake.upper()).isCloseTo(0.856572 * averageShare, within(1e-6));
	}

	@Test
	void givesAtMostFiveSubgroupsHighestShareFirst() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 10));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> faultCounts = List.of(new CodeAgeCount("4", 8, 30), new CodeAgeCount("4.1", 8, 2),
				new CodeAgeCount("4.2", 8, 6), new CodeAgeCount("4.3", 8, 1), new CodeAgeCount("4.4", 8, 5),
				new CodeAgeCount("4.5", 8, 4), new CodeAgeCount("4.10", 8, 3));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, faultCounts, faultCounts);

		FaultGroup lights = group(faultGroups, "4");
		assertThat(lights.subgroups()).extracting(FaultSubgroup::code)
			.containsExactly("4.2", "4.4", "4.5", "4.10", "4.1");
	}

	@Test
	void leavesOutSubgroupsThatNoVehicleOfTheModelHad() {
		List<AgeCount> modelCounts = List.of(new AgeCount(8, 100, 10));
		List<AgeCount> allCounts = List.of(new AgeCount(8, 1000, 100));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		List<CodeAgeCount> modelFaultCounts = List.of(new CodeAgeCount("5", 8, 4), new CodeAgeCount("5.3", 8, 4));
		List<CodeAgeCount> allFaultCounts = List.of(new CodeAgeCount("5", 8, 90), new CodeAgeCount("5.3", 8, 40),
				new CodeAgeCount("5.2", 8, 60));

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, allCounts, modelFaultCounts,
				allFaultCounts);

		FaultGroup axles = group(faultGroups, "5");
		assertThat(axles.subgroups()).extracting(FaultSubgroup::code).containsExactly("5.3");
	}

	@Test
	void aGroupWithoutVehiclesHasNoSubgroups() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 10));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);
		List<CodeAgeCount> noFaults = List.of();

		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, counts, noFaults, noFaults);

		FaultGroup identification = group(faultGroups, "0");
		assertThat(identification.vehiclesWithFault()).isZero();
		assertThat(identification.share()).isZero();
		assertThat(identification.subgroups()).isEmpty();
	}

	FaultGroup group(List<FaultGroup> faultGroups, String code) {
		for (FaultGroup faultGroup : faultGroups) {
			if (faultGroup.code().equals(code)) {
				return faultGroup;
			}
		}
		throw new AssertionError("No group " + code);
	}

}
