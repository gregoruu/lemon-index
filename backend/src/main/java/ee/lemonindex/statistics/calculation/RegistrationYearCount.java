package ee.lemonindex.statistics.calculation;

record RegistrationYearCount(int fromYear, int toYear, long vehicles, long failedVehicles,
		double expectedFailedVehicles) {

	RegistrationYearCount join(RegistrationYearCount other) {
		int firstYear = Math.min(fromYear, other.fromYear);
		int lastYear = Math.max(toYear, other.toYear);
		long allVehicles = vehicles + other.vehicles;
		long allFailedVehicles = failedVehicles + other.failedVehicles;
		double allExpectedFailedVehicles = expectedFailedVehicles + other.expectedFailedVehicles;
		return new RegistrationYearCount(firstYear, lastYear, allVehicles, allFailedVehicles,
				allExpectedFailedVehicles);
	}

}
