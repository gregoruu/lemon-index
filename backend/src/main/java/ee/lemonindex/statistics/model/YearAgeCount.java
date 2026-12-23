package ee.lemonindex.statistics.model;

public record YearAgeCount(int inspectionYear, int vehicleAge, long vehicles, long failedVehicles) {

	public YearAge yearAge() {
		return new YearAge(inspectionYear, vehicleAge);
	}

	public int registrationYear() {
		return inspectionYear - vehicleAge;
	}

	public double failureRate() {
		return (double) failedVehicles / vehicles;
	}

}
