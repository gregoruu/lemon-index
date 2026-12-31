package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;

import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AgeFaultShare;
import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.YearAgeCount;
import org.junit.jupiter.api.Test;

class AverageCarCalculatorTests {

	@Test
	void addsTheYearsOfEachAgeTogether() {
		YearAgeCount older = new YearAgeCount(2025, 9, 200, 40);
		YearAgeCount youngerLastYear = new YearAgeCount(2025, 8, 100, 20);
		YearAgeCount youngerBefore = new YearAgeCount(2024, 8, 300, 20);

		List<AgeFailureRate> ages = AverageCarCalculator.ages(List.of(older, youngerLastYear, youngerBefore),
				List.of());

		AgeFailureRate eight = new AgeFailureRate(8, 400, 0.1, List.of());
		AgeFailureRate nine = new AgeFailureRate(9, 200, 0.2, List.of());
		assertThat(ages).containsExactly(eight, nine);
	}

	@Test
	void givesTheShareOfEachFaultGroupAtTheAge() {
		YearAgeCount lastYear = new YearAgeCount(2025, 8, 100, 20);
		YearAgeCount yearBefore = new YearAgeCount(2024, 8, 300, 20);
		CodeAgeCount brakesLastYear = new CodeAgeCount(2025, "1", 8, 10);
		CodeAgeCount brakesBefore = new CodeAgeCount(2024, "1", 8, 30);
		CodeAgeCount lights = new CodeAgeCount(2025, "4", 8, 20);
		CodeAgeCount lightsOfOlder = new CodeAgeCount(2025, "4", 9, 50);

		List<AgeFailureRate> ages = AverageCarCalculator.ages(List.of(lastYear, yearBefore),
				List.of(lights, brakesLastYear, brakesBefore, lightsOfOlder));

		AgeFaultShare brakesShare = new AgeFaultShare("1", 0.1);
		AgeFaultShare lightsShare = new AgeFaultShare("4", 0.05);
		AgeFailureRate eight = new AgeFailureRate(8, 400, 0.1, List.of(brakesShare, lightsShare));
		assertThat(ages).containsExactly(eight);
	}

	@Test
	void leavesOutAgesWithTooFewResultsAndCarsYoungerThanFour() {
		YearAgeCount tooYoung = new YearAgeCount(2025, 3, 500, 5);
		YearAgeCount tooFew = new YearAgeCount(2025, 50, 99, 10);

		List<AgeFailureRate> ages = AverageCarCalculator.ages(List.of(tooYoung, tooFew), List.of());

		assertThat(ages).isEmpty();
	}

}
