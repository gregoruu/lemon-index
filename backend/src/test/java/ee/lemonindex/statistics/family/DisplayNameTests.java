package ee.lemonindex.statistics.family;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class DisplayNameTests {

	@Test
	void capitalisesALongWord() {
		String displayName = DisplayName.of("QASHQAI");

		assertThat(displayName).isEqualTo("Qashqai");
	}

	@Test
	void capitalisesEachWordAroundAHyphen() {
		String displayName = DisplayName.of("MERCEDES-BENZ");

		assertThat(displayName).isEqualTo("Mercedes-Benz");
	}

	@Test
	void capitalisesTheWordBeforeAPlus() {
		String displayName = DisplayName.of("QASHQAI+2");

		assertThat(displayName).isEqualTo("Qashqai+2");
	}

	@Test
	void capitalisesTheWordAfterANumber() {
		String displayName = DisplayName.of("3 SERIES");

		assertThat(displayName).isEqualTo("3 Series");
	}

	@Test
	void keepsASingleLetterBeforeAHyphen() {
		String displayName = DisplayName.of("C-CLASS");

		assertThat(displayName).isEqualTo("C-Class");
	}

	@Test
	void keepsAShortWord() {
		String displayName = DisplayName.of("BMW");

		assertThat(displayName).isEqualTo("BMW");
	}

	@Test
	void keepsAWordWithADigit() {
		String displayName = DisplayName.of("X5");

		assertThat(displayName).isEqualTo("X5");
	}

	@Test
	void keepsShortWordsAroundAHyphen() {
		String displayName = DisplayName.of("CR-V");

		assertThat(displayName).isEqualTo("CR-V");
	}

	@Test
	void keepsALongWordWithADigit() {
		String displayName = DisplayName.of("RAV4");

		assertThat(displayName).isEqualTo("RAV4");
	}

	@Test
	void capitalisesEveryLongWordOfSeveral() {
		String displayName = DisplayName.of("LAND CRUISER PRADO");

		assertThat(displayName).isEqualTo("Land Cruiser Prado");
	}

	@Test
	void capitalisesAWordWithAnAccent() {
		String displayName = DisplayName.of("MÉGANE");

		assertThat(displayName).isEqualTo("Mégane");
	}

	@Test
	void keepsAWordWithOtherCharacters() {
		String displayName = DisplayName.of("ARKANA / MEGANE CONQUEST (*)");

		assertThat(displayName).isEqualTo("Arkana / Megane Conquest (*)");
	}

}
