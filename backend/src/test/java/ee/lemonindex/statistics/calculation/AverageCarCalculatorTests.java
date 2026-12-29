package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.YearAgeCount;
import org.junit.jupiter.api.Test;

class AverageCarCalculatorTests {

	@Test
	void addsTheYearsOfEachAgeTogether() {
		YearAgeCount older = new YearAgeCount(2025, 9, 200, 40);
		YearAgeCount youngerLastYear = new YearAgeCount(2025, 8, 100, 20);
		YearAgeCount youngerBefore = new YearAgeCount(2024, 8, 300, 20);

		List<AgeFailureRate> ages = AverageCarCalculator.ages(List.of(older, youngerLastYear, youngerBefore));

		AgeFailureRate eight = new AgeFailureRate(8, 400, 0.1);
		AgeFailureRate nine = new AgeFailureRate(9, 200, 0.2);
		assertThat(ages).containsExactly(eight, nine);
	}

	@Test
	void leavesOutAgesWithTooFewResultsAndCarsYoungerThanFour() {
		YearAgeCount tooYoung = new YearAgeCount(2025, 3, 500, 5);
		YearAgeCount tooFew = new YearAgeCount(2025, 50, 99, 10);

		List<AgeFailureRate> ages = AverageCarCalculator.ages(List.of(tooYoung, tooFew));

		assertThat(ages).isEmpty();
	}

}
