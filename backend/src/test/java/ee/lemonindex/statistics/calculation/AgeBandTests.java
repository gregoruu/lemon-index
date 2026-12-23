package ee.lemonindex.statistics.calculation;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;

import org.junit.jupiter.api.Test;

class AgeBandTests {

	@Test
	void leavesOutAgesUnderFour() {
		Optional<AgeBand> band = AgeBand.of(3);

		assertThat(band).isEmpty();
	}

	@Test
	void leavesOutNegativeAges() {
		Optional<AgeBand> band = AgeBand.of(-1);

		assertThat(band).isEmpty();
	}

	@Test
	void putsFourAndFiveInOneBand() {
		Optional<AgeBand> four = AgeBand.of(4);
		Optional<AgeBand> five = AgeBand.of(5);

		assertThat(four).contains(new AgeBand(4));
		assertThat(five).contains(new AgeBand(4));
	}

	@Test
	void putsFourteenAndFifteenInOneBand() {
		Optional<AgeBand> fourteen = AgeBand.of(14);
		Optional<AgeBand> fifteen = AgeBand.of(15);

		assertThat(fourteen).contains(new AgeBand(14));
		assertThat(fifteen).contains(new AgeBand(14));
	}

	@Test
	void putsSixteenAndOlderInOneBand() {
		Optional<AgeBand> sixteen = AgeBand.of(16);
		Optional<AgeBand> seventeen = AgeBand.of(17);
		Optional<AgeBand> forty = AgeBand.of(40);

		assertThat(sixteen).contains(new AgeBand(16));
		assertThat(seventeen).contains(new AgeBand(16));
		assertThat(forty).contains(new AgeBand(16));
	}

	@Test
	void labelsABand() {
		AgeBand band = new AgeBand(8);

		assertThat(band.label()).isEqualTo("8-9");
	}

	@Test
	void labelsTheOldestBand() {
		AgeBand band = new AgeBand(16);

		assertThat(band.label()).isEqualTo("16+");
	}

}
