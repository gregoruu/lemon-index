package ee.lemonindex.statistics;

record YearAgeCount(int inspectionYear, int vehicleAge, long vehicles, long failedVehicles) {

	YearAge yearAge() {
		return new YearAge(inspectionYear, vehicleAge);
	}

	int registrationYear() {
		return inspectionYear - vehicleAge;
	}

	double failureRate() {
		return (double) failedVehicles / vehicles;
	}

}
