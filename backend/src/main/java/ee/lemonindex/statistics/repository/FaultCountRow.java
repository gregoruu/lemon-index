package ee.lemonindex.statistics.repository;

public record FaultCountRow(String make, String model, String family, String makeSlug, String familySlug,
		int inspectionYear, int vehicleAge, String code, int vehiclesWithFault) {
}
