package ee.lemonindex.statistics;

record FailureCountRow(String make, String model, String family, String makeSlug, String familySlug,
		int inspectionYear, int vehicleAge, int vehicles, int failedVehicles) {
}
