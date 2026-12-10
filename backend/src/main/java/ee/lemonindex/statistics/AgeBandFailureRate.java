package ee.lemonindex.statistics;

public record AgeBandFailureRate(String ageBand, int vehicles, int failedVehicles, double failureRate, double lower,
		double upper, double averageFailureRate) {
}
