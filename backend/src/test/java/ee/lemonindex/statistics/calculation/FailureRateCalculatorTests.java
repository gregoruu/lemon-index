package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.YearAgeCount;
import org.junit.jupiter.api.Test;

class FailureRateCalculatorTests {

	@Test
	void poolsTheAgesOfABand() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 8, 60, 6), new YearAgeCount(2024, 9, 40, 4));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void computesTheFailureRateAndInterval() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 8, 640, 96));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands).hasSize(1);
		AgeBandFailureRate eightToNine = ageBands.getFirst();
		assertThat(eightToNine.failureRate()).isCloseTo(0.15, within(1e-6));
		assertThat(eightToNine.lower()).isCloseTo(0.124428, within(1e-6));
		assertThat(eightToNine.upper()).isCloseTo(0.179749, within(1e-6));
	}

	@Test
	void leavesOutBandsWithFewerThan100Vehicles() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 4, 99, 9), new YearAgeCount(2024, 6, 100, 10));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("6-7", 100L, 10L));
	}

	@Test
	void leavesOutAgesUnderFour() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, -1, 500, 50), new YearAgeCount(2024, 3, 500, 50),
				new YearAgeCount(2024, 4, 100, 10));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("4-5", 100L, 10L));
	}

	@Test
	void putsAllAgesFromSixteenIntoTheLastBand() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 16, 50, 5), new YearAgeCount(2024, 17, 30, 3),
				new YearAgeCount(2024, 40, 20, 2));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("16+", 100L, 10L));
	}

	@Test
	void comparesEachAgeOfTheBandWithTheAverageCarOfThatAge() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 8, 60, 6), new YearAgeCount(2024, 9, 40, 4));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 8, 400, 60), new YearAgeCount(2024, 9, 100, 40));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		assertThat(ageBands).hasSize(1);
		AgeBandFailureRate eightToNine = ageBands.getFirst();
		assertThat(eightToNine.failureRate()).isCloseTo(0.1, within(1e-6));
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.25, within(1e-6));
	}

	@Test
	void comparesEachInspectionYearOfTheBandWithTheAverageCarOfThatYear() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2023, 8, 100, 10),
				new YearAgeCount(2024, 8, 300, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2023, 8, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		assertThat(ageBands).hasSize(1);
		AgeBandFailureRate eightToNine = ageBands.getFirst();
		assertThat(eightToNine.vehicles()).isEqualTo(400L);
		assertThat(eightToNine.failedVehicles()).isEqualTo(40L);
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.25, within(1e-6));
	}

	@Test
	void comparesEachBandWithTheAverage() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 4, 100, 1), new YearAgeCount(2024, 8, 100, 50));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 4, 1000, 300),
				new YearAgeCount(2024, 8, 1000, 100));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::comparison)
			.containsExactly(tuple("4-5", Comparison.BETTER), tuple("8-9", Comparison.WORSE));
	}

	@Test
	void ordersBandsByAge() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 16, 100, 30), new YearAgeCount(2024, 4, 100, 1),
				new YearAgeCount(2024, 10, 100, 12));

		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		assertThat(ageBands).extracting(AgeBandFailureRate::ageBand).containsExactly("4-5", "10-11", "16+");
	}

	@Test
	void sumsTheObservedAndExpectedFailuresOfTheShownBands() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 4, 200, 10),
				new YearAgeCount(2024, 8, 100, 20));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 4, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.failedVehicles()).isEqualTo(30L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(50, within(1e-6));
		assertThat(overall.ratio()).isCloseTo(0.6, within(1e-6));
	}

	@Test
	void sumsTheExpectedFailuresOfEachInspectionYear() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2023, 8, 100, 10),
				new YearAgeCount(2024, 8, 300, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2023, 8, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.failedVehicles()).isEqualTo(40L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(100, within(1e-6));
		assertThat(overall.ratio()).isCloseTo(0.4, within(1e-6));
	}

	@Test
	void givesByarsIntervalForTheOverallRatio() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 4, 200, 10),
				new YearAgeCount(2024, 8, 100, 20));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 4, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.lower()).isCloseTo(0.404736, within(1e-6));
		assertThat(overall.upper()).isCloseTo(0.856572, within(1e-6));
	}

	@Test
	void comparesOnlyTheShownBandsOverall() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 4, 99, 90), new YearAgeCount(2024, 8, 100, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 4, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.failedVehicles()).isEqualTo(30L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(30, within(1e-6));
	}

	@Test
	void findsTheModelBetterOverallWhenTheWholeIntervalIsBelowOne() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 4, 200, 10),
				new YearAgeCount(2024, 8, 100, 20));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 4, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.BETTER);
	}

	@Test
	void findsTheModelWorseOverallWhenTheWholeIntervalIsAboveOne() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 8, 100, 50));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.WORSE);
	}

	@Test
	void findsTheModelAboutAverageOverallWhenTheIntervalContainsOne() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 8, 100, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 8, 1000, 300));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);

		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElseThrow();

		assertThat(overall.comparison()).isEqualTo(Comparison.ABOUT_AVERAGE);
	}

	@Test
	void hasNoOverallComparisonWhenNoBandIsShown() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 8, 99, 9));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);

		assertThat(overall).isEmpty();
	}

	@Test
	void hasNoOverallComparisonWhenNoFailureIsExpected() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 8, 100, 0));
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(counts, counts);

		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);

		assertThat(ageBands).hasSize(1);
		assertThat(overall).isEmpty();
	}

}
