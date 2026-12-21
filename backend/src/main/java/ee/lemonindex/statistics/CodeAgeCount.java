package ee.lemonindex.statistics;

record CodeAgeCount(int inspectionYear, String code, int vehicleAge, long vehiclesWithFault) {

	YearAge yearAge() {
		return new YearAge(inspectionYear, vehicleAge);
	}

}
