package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.RegistrationYearFailureRate;
import ee.lemonindex.statistics.model.YearAgeCount;
import org.junit.jupiter.api.Test;

class RegistrationYearCalculatorTests {

	List<Generation> noGenerations = List.of();

	Generation firstGeneration = new Generation("Mk1", "mk1", 2008, 2011, "https://en.wikipedia.org/wiki/Mk1");

	Generation secondGeneration = new Generation("Mk2", "mk2", 2012, null, "https://en.wikipedia.org/wiki/Mk2");

	List<Generation> twoGenerations = List.of(firstGeneration, secondGeneration);

	@Test
	void keepsAYearWith100ResultsOnItsOwn() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 10, 100, 10), new YearAgeCount(2024, 9, 100, 20));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear,
					RegistrationYearFailureRate::vehicles, RegistrationYearFailureRate::failedVehicles)
			.containsExactly(tuple(2014, 2014, 100L, 10L), tuple(2015, 2015, 100L, 20L));
	}

	@Test
	void poolsTheInspectionYearsOfARegistrationYear() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 10, 60, 6), new YearAgeCount(2025, 11, 40, 8));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear,
					RegistrationYearFailureRate::vehicles, RegistrationYearFailureRate::failedVehicles)
			.containsExactly(tuple(2014, 2014, 100L, 14L));
	}

	@Test
	void joinsASmallYearWithOlderYearsUntilThereAre100Results() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 7, 100, 10), new YearAgeCount(2024, 6, 30, 3),
				new YearAgeCount(2024, 5, 30, 2), new YearAgeCount(2024, 4, 40, 1));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear,
					RegistrationYearFailureRate::vehicles, RegistrationYearFailureRate::failedVehicles)
			.containsExactly(tuple(2017, 2017, 100L, 10L), tuple(2018, 2020, 100L, 6L));
	}

	@Test
	void joinsTheLeftoverOldestYearsWithTheLastGroup() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 40, 5, 1), new YearAgeCount(2024, 12, 60, 6),
				new YearAgeCount(2024, 10, 100, 10));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear,
					RegistrationYearFailureRate::vehicles, RegistrationYearFailureRate::failedVehicles)
			.containsExactly(tuple(1984, 2014, 165L, 17L));
	}

	@Test
	void neverJoinsYearsAcrossGenerations() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 13, 100, 10), new YearAgeCount(2024, 12, 60, 6),
				new YearAgeCount(2024, 11, 60, 6));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				twoGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear)
			.containsExactly(tuple(2011, 2011), tuple(2012, 2013));
	}

	@Test
	void leavesOutAGenerationWithFewerThan100Results() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 13, 100, 10), new YearAgeCount(2024, 12, 99, 9));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				twoGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear)
			.containsExactly(tuple(2011, 2011));
	}

	@Test
	void keepsTheYearsBeforeTheFirstGenerationApart() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 18, 60, 6), new YearAgeCount(2024, 17, 60, 6),
				new YearAgeCount(2024, 16, 100, 10));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				twoGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear)
			.containsExactly(tuple(2006, 2007), tuple(2008, 2008));
	}

	@Test
	void leavesOutResultsUnderTheAgeOfFour() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 4, 100, 10), new YearAgeCount(2023, 3, 500, 500),
				new YearAgeCount(2024, 3, 500, 500));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::toYear,
					RegistrationYearFailureRate::vehicles, RegistrationYearFailureRate::failedVehicles)
			.containsExactly(tuple(2020, 2020, 100L, 10L));
	}

	@Test
	void hasNoYearsWhenThereAreFewerThan100Results() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 10, 50, 5), new YearAgeCount(2024, 9, 49, 4));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years).isEmpty();
	}

	@Test
	void computesTheFailureRateAndInterval() {
		List<YearAgeCount> counts = List.of(new YearAgeCount(2024, 8, 640, 96));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(counts, counts,
				noGenerations);

		assertThat(years).hasSize(1);
		RegistrationYearFailureRate year = years.getFirst();
		assertThat(year.failureRate()).isCloseTo(0.15, within(1e-6));
		assertThat(year.lower()).isCloseTo(0.124428, within(1e-6));
		assertThat(year.upper()).isCloseTo(0.179749, within(1e-6));
	}

	@Test
	void weightsTheAverageCarByTheInspectionYearsOfTheModel() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2023, 8, 100, 10),
				new YearAgeCount(2024, 9, 300, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2023, 8, 1000, 100),
				new YearAgeCount(2024, 9, 1000, 300));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(modelCounts, allCounts,
				noGenerations);

		assertThat(years).hasSize(1);
		RegistrationYearFailureRate year = years.getFirst();
		assertThat(year.averageFailureRate()).isCloseTo(0.25, within(1e-6));
	}

	@Test
	void comparesEachYearWithTheAverage() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 9, 100, 50), new YearAgeCount(2024, 8, 100, 1));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 9, 1000, 100),
				new YearAgeCount(2024, 8, 1000, 300));

		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(modelCounts, allCounts,
				noGenerations);

		assertThat(years)
			.extracting(RegistrationYearFailureRate::fromYear, RegistrationYearFailureRate::comparison)
			.containsExactly(tuple(2015, Comparison.WORSE), tuple(2016, Comparison.BETTER));
	}

	@Test
	void sumsTheYearsIntoATotal() {
		List<YearAgeCount> modelCounts = List.of(new YearAgeCount(2024, 9, 100, 20), new YearAgeCount(2024, 8, 300, 30));
		List<YearAgeCount> allCounts = List.of(new YearAgeCount(2024, 9, 1000, 300),
				new YearAgeCount(2024, 8, 1000, 100));
		List<RegistrationYearFailureRate> years = RegistrationYearCalculator.registrationYears(modelCounts, allCounts,
				noGenerations);

		RegistrationYearFailureRate total = RegistrationYearCalculator.total(years).orElseThrow();

		assertThat(total.fromYear()).isEqualTo(2015);
		assertThat(total.toYear()).isEqualTo(2016);
		assertThat(total.vehicles()).isEqualTo(400L);
		assertThat(total.failedVehicles()).isEqualTo(50L);
		assertThat(total.failureRate()).isCloseTo(0.125, within(1e-6));
		assertThat(total.averageFailureRate()).isCloseTo(0.15, within(1e-6));
	}

	@Test
	void hasNoTotalWithoutYears() {
		Optional<RegistrationYearFailureRate> total = RegistrationYearCalculator.total(List.of());

		assertThat(total).isEmpty();
	}

}
