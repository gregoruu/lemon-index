package ee.lemonindex.inspection.model;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.Optional;

import org.junit.jupiter.api.Test;

class FaultCodeTests {

	@Test
	void groupIsTheFirstNumberOfTheCode() {
		FaultCode code = new FaultCode("4.7.1.2.");

		Optional<String> group = code.group();

		assertThat(group).contains("4");
	}

	@Test
	void subgroupIsTheFirstTwoNumbersOfTheCode() {
		FaultCode code = new FaultCode("4.7.1.2.");

		Optional<String> subgroup = code.subgroup();

		assertThat(subgroup).contains("4.7");
	}

	@Test
	void readsAGroupWithTwoDigits() {
		FaultCode code = new FaultCode("12.3.1.");

		Optional<String> group = code.group();

		assertThat(group).contains("12");
	}

	@Test
	void readsASubgroupWithTwoDigits() {
		FaultCode code = new FaultCode("4.10.1.");

		Optional<String> subgroup = code.subgroup();

		assertThat(subgroup).contains("4.10");
	}

	@Test
	void readsACodeWithoutTheLastDot() {
		FaultCode code = new FaultCode("5.3.4.3");

		Optional<String> subgroup = code.subgroup();

		assertThat(subgroup).contains("5.3");
	}

	@Test
	void aGroupCodeHasNoSubgroup() {
		FaultCode code = new FaultCode("4.");

		Optional<String> group = code.group();
		Optional<String> subgroup = code.subgroup();

		assertThat(group).contains("4");
		assertThat(subgroup).isEmpty();
	}

	@Test
	void aCodeStartingWithALetterHasNoGroup() {
		FaultCode code = new FaultCode("T1.1.17.6.");

		Optional<String> group = code.group();
		Optional<String> subgroup = code.subgroup();

		assertThat(group).isEmpty();
		assertThat(subgroup).isEmpty();
	}

	@Test
	void aDotHasNoGroup() {
		FaultCode code = new FaultCode(".");

		Optional<String> group = code.group();
		Optional<String> subgroup = code.subgroup();

		assertThat(group).isEmpty();
		assertThat(subgroup).isEmpty();
	}

	@Test
	void aMissingCodeHasNoGroup() {
		FaultCode code = new FaultCode(null);

		Optional<String> group = code.group();
		Optional<String> subgroup = code.subgroup();

		assertThat(group).isEmpty();
		assertThat(subgroup).isEmpty();
	}

}
