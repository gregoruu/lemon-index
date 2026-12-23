package ee.lemonindex.statistics.calculation;

public record FailureCount(int vehicles, int failedVehicles) {

	FailureCount addVehicle(boolean failed) {
		if (failed) {
			return new FailureCount(vehicles + 1, failedVehicles + 1);
		}
		return new FailureCount(vehicles + 1, failedVehicles);
	}

}
