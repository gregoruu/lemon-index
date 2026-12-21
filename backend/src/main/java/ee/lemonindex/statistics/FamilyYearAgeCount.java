package ee.lemonindex.statistics;

record FamilyYearAgeCount(String makeSlug, String familySlug, int inspectionYear, int vehicleAge, long vehicles,
		long failedVehicles) {

	FamilyKey family() {
		return new FamilyKey(makeSlug, familySlug);
	}

	YearAgeCount yearAgeCount() {
		return new YearAgeCount(inspectionYear, vehicleAge, vehicles, failedVehicles);
	}

}
