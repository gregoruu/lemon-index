package ee.lemonindex.statistics.repository;

import ee.lemonindex.statistics.model.YearAgeCount;

public record FamilyYearAgeCount(String makeSlug, String familySlug, int inspectionYear, int vehicleAge, long vehicles,
		long failedVehicles) {

	public FamilyKey family() {
		return new FamilyKey(makeSlug, familySlug);
	}

	public YearAgeCount yearAgeCount() {
		return new YearAgeCount(inspectionYear, vehicleAge, vehicles, failedVehicles);
	}

}
