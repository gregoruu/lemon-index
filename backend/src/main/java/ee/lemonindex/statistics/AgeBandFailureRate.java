package ee.lemonindex.statistics;

public record AgeBandFailureRate(String ageBand, long vehicles, long failedVehicles, double failureRate, double lower,
		double upper, double averageFailureRate) {
}
