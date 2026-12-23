package ee.lemonindex.statistics.family;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SlugTests {

	@Test
	void lowercasesAndJoinsWordsWithAHyphen() {
		String slug = Slug.of("COROLLA VERSO");

		assertThat(slug).isEqualTo("corolla-verso");
	}

	@Test
	void turnsASlashWithSpacesIntoOneHyphen() {
		String slug = Slug.of("TRANSIT / TOURNEO");

		assertThat(slug).isEqualTo("transit-tourneo");
	}

	@Test
	void dropsAnAmpersand() {
		String slug = Slug.of("TOWN & COUNTRY");

		assertThat(slug).isEqualTo("town-country");
	}

	@Test
	void dropsAccents() {
		String slug = Slug.of("BÜRSTNER");

		assertThat(slug).isEqualTo("burstner");
	}

	@Test
	void spellsOutATrailingPlus() {
		String slug = Slug.of("KA+");

		assertThat(slug).isEqualTo("ka-plus");
	}

	@Test
	void spellsOutAPlusBetweenWords() {
		String slug = Slug.of("QASHQAI+2");

		assertThat(slug).isEqualTo("qashqai-plus-2");
	}

	@Test
	void trimsATrailingHyphen() {
		String slug = Slug.of("ARKANA / MEGANE CONQUEST (*)");

		assertThat(slug).isEqualTo("arkana-megane-conquest");
	}

	@Test
	void trimsALeadingHyphen() {
		String slug = Slug.of("(*) ARKANA");

		assertThat(slug).isEqualTo("arkana");
	}

	@Test
	void keepsAHyphenBetweenDigits() {
		String slug = Slug.of("9-5");

		assertThat(slug).isEqualTo("9-5");
	}

	@Test
	void isEmptyForANameWithoutLettersOrDigits() {
		String slug = Slug.of("-");

		assertThat(slug).isEmpty();
	}

}
