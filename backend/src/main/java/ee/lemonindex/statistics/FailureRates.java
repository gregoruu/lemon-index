package ee.lemonindex.statistics;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Component;

@Component
public class FailureRates {

	public Optional<ModelFailureRates> forModel(String make, String model) {
		if ("TOYOTA".equals(make) && "COROLLA".equals(model)) {
			ModelFailureRates corolla = corolla();
			return Optional.of(corolla);
		}
		return Optional.empty();
	}

	private ModelFailureRates corolla() {
		AgeBandFailureRate sixToSeven = new AgeBandFailureRate("6-7", 812, 89, 0.11, 0.09, 0.13, 0.12);
		AgeBandFailureRate eightToNine = new AgeBandFailureRate("8-9", 640, 96, 0.15, 0.12, 0.18, 0.17);
		List<AgeBandFailureRate> ageBands = List.of(sixToSeven, eightToNine);
		return new ModelFailureRates("TOYOTA", "COROLLA", ageBands);
	}

}
