package ee.lemonindex.inspection;

import java.time.LocalDate;

record Inspection(LocalDate month, String inspectionType, String decision, String faults, Integer vehicleId,
		Integer firstRegYear, String make, String model, String category, String bodyType) {

	int year() {
		return month.getYear();
	}

	boolean isPassengerCar() {
		return "M1".equals(category) || "M1G".equals(category);
	}

}
