package ee.lemonindex.statistics.family;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ModelFamiliesTests {

	ModelFamilies modelFamilies = new ModelFamilies();

	@Test
	void usesTheRulesWhenThereIsNoException() {
		String family = modelFamilies.familyOf("BMW", "320D XDRIVE");

		assertThat(family).isEqualTo("3 SERIES");
	}

	@Test
	void usesTheExceptionForTheRawModel() {
		String family = modelFamilies.familyOf("OPEL", "ZAFIRA TOURER");

		assertThat(family).isEqualTo("ZAFIRA");
	}

	@Test
	void usesTheExceptionForTheRuleResult() {
		String family = modelFamilies.familyOf("OPEL", "ASTRA CARAVAN 1.6");

		assertThat(family).isEqualTo("ASTRA");
	}

	@Test
	void usesTheExceptionForAModelWhoseWordsAreAllDropped() {
		String family = modelFamilies.familyOf("VOLKSWAGEN", "KOMBI");

		assertThat(family).isEqualTo("TRANSPORTER");
	}

	@Test
	void keepsTheRawModelWhenEveryWordIsDroppedAndThereIsNoException() {
		String family = modelFamilies.familyOf("AUDI", "COUPE");

		assertThat(family).isEqualTo("COUPE");
	}

	@Test
	void tellsThatAModelWithOnlyDroppedWordsAndNoExceptionLacksAFamily() {
		boolean lacksFamily = modelFamilies.lacksFamily("AUDI", "COUPE");

		assertThat(lacksFamily).isTrue();
	}

	@Test
	void tellsThatAModelWithOnlyDroppedWordsAndAnExceptionHasAFamily() {
		boolean lacksFamily = modelFamilies.lacksFamily("VOLKSWAGEN", "KOMBI");

		assertThat(lacksFamily).isFalse();
	}

	@Test
	void tellsThatAModelWithAKeptWordHasAFamily() {
		boolean lacksFamily = modelFamilies.lacksFamily("VOLKSWAGEN", "PASSAT VARIANT");

		assertThat(lacksFamily).isFalse();
	}

	@Test
	void usesTheListedDisplayName() {
		String displayName = modelFamilies.displayName("HYUNDAI", "I30");

		assertThat(displayName).isEqualTo("i30");
	}

	@Test
	void writesAnUnlistedDisplayNameByTheRule() {
		String displayName = modelFamilies.displayName("VOLKSWAGEN", "PASSAT");

		assertThat(displayName).isEqualTo("Passat");
	}

	@Test
	void looksUpTheDisplayNameByMake() {
		String displayName = modelFamilies.displayName("KIA", "I30");

		assertThat(displayName).isEqualTo("I30");
	}

	@Test
	void mapsARawMakeToItsCanonicalMake() {
		String make = modelFamilies.canonicalMake("TESLA MOTORS");

		assertThat(make).isEqualTo("TESLA");
	}

	@Test
	void keepsAnUnlistedMake() {
		String make = modelFamilies.canonicalMake("VOLVO");

		assertThat(make).isEqualTo("VOLVO");
	}

	@Test
	void usesTheRulesOfTheCanonicalMake() {
		String family = modelFamilies.familyOf("MERCEDES-AMG", "C 63");

		assertThat(family).isEqualTo("C-CLASS");
	}

	@Test
	void usesTheListedMakeDisplayName() {
		String displayName = modelFamilies.makeDisplayName("KIA");

		assertThat(displayName).isEqualTo("Kia");
	}

	@Test
	void usesTheMakeDisplayNameOfTheCanonicalMake() {
		String displayName = modelFamilies.makeDisplayName("TESLA MOTORS");

		assertThat(displayName).isEqualTo("Tesla");
	}

	@Test
	void writesAnUnlistedMakeDisplayNameByTheRule() {
		String displayName = modelFamilies.makeDisplayName("VOLKSWAGEN");

		assertThat(displayName).isEqualTo("Volkswagen");
	}

}
