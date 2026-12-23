package ee.lemonindex.inspection.model;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;

import org.junit.jupiter.api.Test;

class FaultTokenTests {

	@Test
	void readsLevelAndFaultId() {
		List<FaultToken> tokens = FaultToken.parseAll("OV:100103882");

		assertThat(tokens).containsExactly(new FaultToken("OV", 100103882));
	}

	@Test
	void readsTokensSeparatedBySemicolons() {
		List<FaultToken> tokens = FaultToken.parseAll("OV:100103882;VO:100103788;EOV:100104012");

		assertThat(tokens).containsExactly(new FaultToken("OV", 100103882), new FaultToken("VO", 100103788),
				new FaultToken("EOV", 100104012));
	}

	@Test
	void readsNoTokensWhenThereAreNoFaults() {
		List<FaultToken> tokens = FaultToken.parseAll(null);

		assertThat(tokens).isEmpty();
	}

	@Test
	void rejectsATokenWithoutLevel() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV:100103882;100103788"))
			.hasMessage("Fault \"100103788\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsATokenWithAnInvalidId() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV:abc"))
			.hasMessage("Fault \"OV:abc\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsATokenWithATrailingColon() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV:100104012:"))
			.hasMessage("Fault \"OV:100104012:\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsAnUnknownLevel() {
		assertThatThrownBy(() -> FaultToken.parseAll("OX:100104012"))
			.hasMessage("Fault \"OX:100104012\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsATokenWithoutId() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV:"))
			.hasMessage("Fault \"OV:\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsAnEmptyToken() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV:100104012;;VO:100103788"))
			.hasMessage("Fault \"\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsALowercaseLevel() {
		assertThatThrownBy(() -> FaultToken.parseAll("ov:100104012"))
			.hasMessage("Fault \"ov:100104012\" is not in the form LEVEL:ID");
	}

	@Test
	void rejectsSpacesAroundTheId() {
		assertThatThrownBy(() -> FaultToken.parseAll("OV: 100104012"))
			.hasMessage("Fault \"OV: 100104012\" is not in the form LEVEL:ID");
	}

	@Test
	void countsAMajorFault() {
		FaultToken token = new FaultToken("OV", 100103882);

		assertThat(token.isMajorOrDangerous()).isTrue();
	}

	@Test
	void countsADangerousFault() {
		FaultToken token = new FaultToken("EOV", 100103882);

		assertThat(token.isMajorOrDangerous()).isTrue();
	}

	@Test
	void ignoresAMinorFault() {
		FaultToken token = new FaultToken("VO", 100103882);

		assertThat(token.isMajorOrDangerous()).isFalse();
	}

}
