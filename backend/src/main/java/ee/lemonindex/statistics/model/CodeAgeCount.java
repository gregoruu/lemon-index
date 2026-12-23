package ee.lemonindex.statistics.model;

public record CodeAgeCount(int inspectionYear, String code, int vehicleAge, long vehiclesWithFault) {

	public YearAge yearAge() {
		return new YearAge(inspectionYear, vehicleAge);
	}

}
