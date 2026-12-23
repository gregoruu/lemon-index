package ee.lemonindex.inspection.repository;

public record PeriodicInspectionRow(int vehicleId, String make, String model, int firstRegYear, String decision,
		String faults) {
}
