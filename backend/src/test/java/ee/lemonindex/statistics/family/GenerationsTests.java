package ee.lemonindex.statistics.family;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.util.List;

import ee.lemonindex.statistics.model.Generation;
import org.junit.jupiter.api.Test;

class GenerationsTests {

	@Test
	void ordersTheGenerationsOfAFamilyByStartYear() throws IOException {
		Generations generations = new Generations();

		List<Generation> threeSeries = generations.of("BMW", "3 SERIES");

		assertThat(threeSeries).extracting(Generation::code).containsExactly("E36", "E46", "E90", "F30", "G20");
	}

	@Test
	void endsAGenerationTheYearBeforeTheNextOneStarts() throws IOException {
		Generations generations = new Generations();

		List<Generation> threeSeries = generations.of("BMW", "3 SERIES");

		Generation e90 = threeSeries.get(2);
		Generation expected = new Generation("E90", "e90", 2005, 2011,
				"https://en.wikipedia.org/wiki/BMW_3_Series_(E90)");
		assertThat(e90).isEqualTo(expected);
	}

	@Test
	void leavesTheNewestGenerationOpenEnded() throws IOException {
		Generations generations = new Generations();

		List<Generation> threeSeries = generations.of("BMW", "3 SERIES");

		Generation g20 = threeSeries.getLast();
		assertThat(g20.fromYear()).isEqualTo(2019);
		assertThat(g20.toYear()).isNull();
	}

	@Test
	void makesTheSlugFromTheCode() throws IOException {
		Generations generations = new Generations();

		List<Generation> golf = generations.of("VOLKSWAGEN", "GOLF");

		assertThat(golf).extracting(Generation::slug).contains("mk4", "mk8");
	}

	@Test
	void readsASourceLinkWithACommaInIt() throws IOException {
		Generations generations = new Generations();

		List<Generation> focus = generations.of("FORD", "FOCUS");

		Generation mk2 = focus.get(1);
		assertThat(mk2.source()).isEqualTo("https://en.wikipedia.org/wiki/Ford_Focus_(second_generation,_Europe)");
	}

	@Test
	void givesNoGenerationsForAFamilyWithoutATable() throws IOException {
		Generations generations = new Generations();

		List<Generation> niva = generations.of("LADA", "NIVA");

		assertThat(niva).isEmpty();
	}

	@Test
	void readsTheGenerationsOfTheFamiliesAddedAfterTheNameMerges() throws IOException {
		Generations generations = new Generations();

		List<Generation> transit = generations.of("FORD", "TRANSIT");

		assertThat(transit).extracting(Generation::code).containsExactly("Mk1", "VE6", "V184", "V363");
	}

	@Test
	void readsTheGenerationsOfTheMiniCooper() throws IOException {
		Generations generations = new Generations();

		List<Generation> cooper = generations.of("MINI", "COOPER");

		assertThat(cooper).extracting(Generation::code).containsExactly("R50", "R56", "F56", "F66");
	}

}
