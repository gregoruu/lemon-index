package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

class FailureRateCalculatorTests {

	@Test
	void poolsTheAgesOfABand() {
		List<AgeCount> counts = List.of(new AgeCount(8, 60, 6), new AgeCount(9, 40, 4));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void computesTheFailureRateAndInterval() {
		List<AgeCount> counts = List.of(new AgeCount(8, 640, 96));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands).hasSize(1);
		AgeBandFailureRate eightToNine = ageBands.getFirst();
		assertThat(eightToNine.failureRate()).isCloseTo(0.15, within(1e-6));
		assertThat(eightToNine.lower()).isCloseTo(0.124428, within(1e-6));
		assertThat(eightToNine.upper()).isCloseTo(0.179749, within(1e-6));
	}

	@Test
	void leavesOutBandsWithFewerThan100Vehicles() {
		List<AgeCount> counts = List.of(new AgeCount(4, 99, 9), new AgeCount(6, 100, 10));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("6-7", 100L, 10L));
	}

	@Test
	void leavesOutAgesUnderFour() {
		List<AgeCount> counts = List.of(new AgeCount(-1, 500, 50), new AgeCount(3, 500, 50),
				new AgeCount(4, 100, 10));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("4-5", 100L, 10L));
	}

	@Test
	void putsAllAgesFromSixteenIntoTheLastBand() {
		List<AgeCount> counts = List.of(new AgeCount(16, 50, 5), new AgeCount(17, 30, 3), new AgeCount(40, 20, 2));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("16+", 100L, 10L));
	}

	@Test
	void comparesWithTheAverageOfAllModels() {
		List<AgeCount> modelCounts = List.of(new AgeCount(8, 100, 10));
		List<AgeCount> allCounts = List.of(new AgeCount(8, 400, 60), new AgeCount(9, 100, 40));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		assertThat(ageBands).hasSize(1);
		AgeBandFailureRate eightToNine = ageBands.getFirst();
		assertThat(eightToNine.failureRate()).isCloseTo(0.1, within(1e-6));
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.2, within(1e-6));
	}

	@Test
	void comparesEachBandWithTheAverage() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 100, 1), new AgeCount(8, 100, 50));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 300), new AgeCount(8, 1000, 100));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::comparison)
			.containsExactly(tuple("4-5", Comparison.BETTER), tuple("8-9", Comparison.WORSE));
	}

	@Test
	void ordersBandsByAge() {
		List<AgeCount> counts = List.of(new AgeCount(16, 100, 30), new AgeCount(4, 100, 1),
				new AgeCount(10, 100, 12));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands).extracting(AgeBandFailureRate::ageBand).containsExactly("4-5", "10-11", "16+");
	}

	@Test
	void sumsTheObservedAndExpectedFailuresOfTheShownBands() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.failedVehicles()).isEqualTo(30L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(50, within(1e-6));
		assertThat(overall.ratio()).isCloseTo(0.6, within(1e-6));
	}

	@Test
	void givesByarsIntervalForTheOverallRatio() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.lower()).isCloseTo(0.404736, within(1e-6));
		assertThat(overall.upper()).isCloseTo(0.856572, within(1e-6));
	}

	@Test
	void comparesOnlyTheShownBandsOverall() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 99, 90), new AgeCount(8, 100, 30));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.failedVehicles()).isEqualTo(30L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(30, within(1e-6));
	}

	@Test
	void findsTheModelBetterOverallWhenTheWholeIntervalIsBelowOne() {
		List<AgeCount> modelCounts = List.of(new AgeCount(4, 200, 10), new AgeCount(8, 100, 20));
		List<AgeCount> allCounts = List.of(new AgeCount(4, 1000, 100), new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.BETTER);
	}

	@Test
	void findsTheModelWorseOverallWhenTheWholeIntervalIsAboveOne() {
		List<AgeCount> modelCounts = List.of(new AgeCount(8, 100, 50));
		List<AgeCount> allCounts = List.of(new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.WORSE);
	}

	@Test
	void findsTheModelAboutAverageOverallWhenTheIntervalContainsOne() {
		List<AgeCount> modelCounts = List.of(new AgeCount(8, 100, 30));
		List<AgeCount> allCounts = List.of(new AgeCount(8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.ABOUT_AVERAGE);
	}

	@Test
	void hasNoOverallComparisonWhenNoBandIsShown() {
		List<AgeCount> counts = List.of(new AgeCount(8, 99, 9));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);

		assertThat(overall).isEmpty();
	}

	@Test
	void hasNoOverallComparisonWhenNoFailureIsExpected() {
		List<AgeCount> counts = List.of(new AgeCount(8, 100, 0));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);

		assertThat(ageBands).hasSize(1);
		assertThat(overall).isEmpty();
	}

}
