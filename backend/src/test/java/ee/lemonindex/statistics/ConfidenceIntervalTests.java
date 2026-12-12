package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import org.junit.jupiter.api.Test;

class ConfidenceIntervalTests {

	@Test
	void matchesTheWilsonIntervalFor96Of640() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(96, 640);

		assertThat(interval.lower()).isCloseTo(0.124428, within(1e-6));
		assertThat(interval.upper()).isCloseTo(0.179749, within(1e-6));
	}

	@Test
	void startsAtZeroWhenNoVehicleFailed() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(0, 100);

		assertThat(interval.lower()).isCloseTo(0, within(1e-6));
		assertThat(interval.upper()).isCloseTo(0.036995, within(1e-6));
	}

	@Test
	void endsAtOneWhenEveryVehicleFailed() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(100, 100);

		assertThat(interval.lower()).isCloseTo(0.963005, within(1e-6));
		assertThat(interval.upper()).isCloseTo(1, within(1e-6));
	}

	@Test
	void neverGoesBelowZero() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(0, 101);

		assertThat(interval.lower()).isEqualTo(0.0);
	}

	@Test
	void neverGoesAboveOne() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(102, 102);

		assertThat(interval.upper()).isEqualTo(1.0);
	}

	@Test
	void isExactlyZeroWhenNoVehicleFailed() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(0, 108);

		assertThat(interval.lower()).isEqualTo(0.0);
	}

	@Test
	void isExactlyOneWhenEveryVehicleFailed() {
		ConfidenceInterval interval = ConfidenceInterval.wilson(100, 100);

		assertThat(interval.upper()).isEqualTo(1.0);
	}

}
