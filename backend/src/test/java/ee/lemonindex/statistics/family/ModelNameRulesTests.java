package ee.lemonindex.statistics.family;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class ModelNameRulesTests {

	@Test
	void groupsABmwEngineNameUnderItsSeries() {
		String family = ModelNameRules.familyOf("BMW", "320D XDRIVE");

		assertThat(family).isEqualTo("3 SERIES");
	}

	@Test
	void keepsTheLetterAndDigitOfABmwX() {
		String family = ModelNameRules.familyOf("BMW", "X5 3.0D");

		assertThat(family).isEqualTo("X5");
	}

	@Test
	void dropsTheDriveWordsOfABmwWithoutASeriesNumber() {
		String family = ModelNameRules.familyOf("BMW", "ACTIVEHYBRID XDRIVE");

		assertThat(family).isEqualTo("ACTIVEHYBRID");
	}

	@Test
	void groupsAMercedesUnderItsClass() {
		String family = ModelNameRules.familyOf("MERCEDES-BENZ", "C 220 CDI");

		assertThat(family).isEqualTo("C-CLASS");
	}

	@Test
	void groupsAMercedesUnderATwoLetterClass() {
		String family = ModelNameRules.familyOf("MERCEDES-BENZ", "ML 320 CDI 4MATIC");

		assertThat(family).isEqualTo("ML-CLASS");
	}

	@Test
	void prefersTheLongerMercedesClass() {
		String family = ModelNameRules.familyOf("MERCEDES-BENZ", "CLA 200");

		assertThat(family).isEqualTo("CLA-CLASS");
	}

	@Test
	void groupsAMercedesWrittenWithAHyphen() {
		String family = ModelNameRules.familyOf("MERCEDES-BENZ", "E-KLASSE");

		assertThat(family).isEqualTo("E-CLASS");
	}

	@Test
	void keepsAMercedesThatIsNotAClass() {
		String family = ModelNameRules.familyOf("MERCEDES-BENZ", "SPRINTER");

		assertThat(family).isEqualTo("SPRINTER");
	}

	@Test
	void groupsALexusUnderItsLetters() {
		String family = ModelNameRules.familyOf("LEXUS", "RX 450H");

		assertThat(family).isEqualTo("RX");
	}

	@Test
	void groupsALexusWrittenWithoutASpace() {
		String family = ModelNameRules.familyOf("LEXUS", "IS250");

		assertThat(family).isEqualTo("IS");
	}

	@Test
	void joinsTheLetterAndNumberOfAHyundai() {
		String family = ModelNameRules.familyOf("HYUNDAI", "I 30");

		assertThat(family).isEqualTo("I30");
	}

	@Test
	void groupsAMiniCountrymanUnderCountryman() {
		String family = ModelNameRules.familyOf("MINI", "COUNTRYMAN COOPER S ALL4");

		assertThat(family).isEqualTo("COUNTRYMAN");
	}

	@Test
	void groupsAMiniCountrymanWrittenAfterTheEngineUnderCountryman() {
		String family = ModelNameRules.familyOf("MINI", "COOPER D COUNTRYMAN ALL4");

		assertThat(family).isEqualTo("COUNTRYMAN");
	}

	@Test
	void groupsAMiniClubmanUnderClubman() {
		String family = ModelNameRules.familyOf("MINI", "COOPER S CLUBMAN");

		assertThat(family).isEqualTo("CLUBMAN");
	}

	@Test
	void groupsAMiniClubmanWrittenFirstUnderClubman() {
		String family = ModelNameRules.familyOf("MINI", "CLUBMAN COOPER");

		assertThat(family).isEqualTo("CLUBMAN");
	}

	@Test
	void groupsAMiniPacemanUnderPaceman() {
		String family = ModelNameRules.familyOf("MINI", "PACEMAN COOPER S ALL4");

		assertThat(family).isEqualTo("PACEMAN");
	}

	@Test
	void groupsAMiniOneUnderCooper() {
		String family = ModelNameRules.familyOf("MINI", "ONE");

		assertThat(family).isEqualTo("COOPER");
	}

	@Test
	void groupsAMiniCooperSdUnderCooper() {
		String family = ModelNameRules.familyOf("MINI", "COOPER SD");

		assertThat(family).isEqualTo("COOPER");
	}

	@Test
	void groupsAMiniJohnCooperWorksUnderCooper() {
		String family = ModelNameRules.familyOf("MINI", "JOHN COOPER WORKS");

		assertThat(family).isEqualTo("COOPER");
	}

	@Test
	void groupsAMiniCabrioUnderCooper() {
		String family = ModelNameRules.familyOf("MINI", "COOPER S CABRIO");

		assertThat(family).isEqualTo("COOPER");
	}

	@Test
	void groupsAMiniAll4UnderCooper() {
		String family = ModelNameRules.familyOf("MINI", "COOPER ALL4");

		assertThat(family).isEqualTo("COOPER");
	}

	@Test
	void splitsWordsAtANoBreakSpace() {
		String family = ModelNameRules.familyOf("VOLKSWAGEN", "PASSAT\u00A0VARIANT");

		assertThat(family).isEqualTo("PASSAT");
	}

	@Test
	void dropsABodyWord() {
		String family = ModelNameRules.familyOf("VOLKSWAGEN", "PASSAT VARIANT");

		assertThat(family).isEqualTo("PASSAT");
	}

	@Test
	void keepsAWordThatNamesADifferentCar() {
		String family = ModelNameRules.familyOf("VOLKSWAGEN", "GOLF PLUS");

		assertThat(family).isEqualTo("GOLF PLUS");
	}

	@Test
	void dropsBodyEngineSizeAndEngineWords() {
		String family = ModelNameRules.familyOf("AUDI", "A6 AVANT 2.0 TDI");

		assertThat(family).isEqualTo("A6");
	}

	@Test
	void dropsAnEngineSizeWithLetters() {
		String family = ModelNameRules.familyOf("TOYOTA", "AVENSIS 2.0D");

		assertThat(family).isEqualTo("AVENSIS");
	}

	@Test
	void dropsBrackets() {
		String family = ModelNameRules.familyOf("TOYOTA", "LAND CRUISER (150 SERIES)");

		assertThat(family).isEqualTo("LAND CRUISER 150 SERIES");
	}

	@Test
	void keepsTheRawModelWhenEveryWordIsDropped() {
		String family = ModelNameRules.familyOf("HYUNDAI", "COUPE");

		assertThat(family).isEqualTo("COUPE");
	}

	@Test
	void tellsWhenEveryWordIsDropped() {
		boolean dropsEveryWord = ModelNameRules.dropsEveryWord("HYUNDAI", "COUPE");

		assertThat(dropsEveryWord).isTrue();
	}

	@Test
	void tellsWhenAWordIsKept() {
		boolean dropsEveryWord = ModelNameRules.dropsEveryWord("VOLKSWAGEN", "PASSAT VARIANT");

		assertThat(dropsEveryWord).isFalse();
	}

}
