package ee.lemonindex.statistics.model;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ComparisonTests {

	@Test
	void isBetterWhenTheWholeIntervalIsBelowTheAverage() {
		ConfidenceInterval interval = new ConfidenceInterval(0.10, 0.15);

		Comparison comparison = Comparison.of(interval, 0.2);

		assertThat(comparison).isEqualTo(Comparison.BETTER);
	}

	@Test
	void isWorseWhenTheWholeIntervalIsAboveTheAverage() {
		ConfidenceInterval interval = new ConfidenceInterval(0.25, 0.30);

		Comparison comparison = Comparison.of(interval, 0.2);

		assertThat(comparison).isEqualTo(Comparison.WORSE);
	}

	@Test
	void isAboutAverageWhenTheIntervalContainsTheAverage() {
		ConfidenceInterval interval = new ConfidenceInterval(0.15, 0.25);

		Comparison comparison = Comparison.of(interval, 0.2);

		assertThat(comparison).isEqualTo(Comparison.ABOUT_AVERAGE);
	}

	@Test
	void isAboutAverageWhenTheUpperBoundTouchesTheAverage() {
		ConfidenceInterval interval = new ConfidenceInterval(0.15, 0.2);

		Comparison comparison = Comparison.of(interval, 0.2);

		assertThat(comparison).isEqualTo(Comparison.ABOUT_AVERAGE);
	}

	@Test
	void isAboutAverageWhenTheLowerBoundTouchesTheAverage() {
		ConfidenceInterval interval = new ConfidenceInterval(0.2, 0.25);

		Comparison comparison = Comparison.of(interval, 0.2);

		assertThat(comparison).isEqualTo(Comparison.ABOUT_AVERAGE);
	}

}
