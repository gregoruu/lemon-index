package ee.lemonindex.statistics;

import java.util.List;

public record ModelFailureRates(String make, String model, List<AgeBandFailureRate> ageBands) {
}
