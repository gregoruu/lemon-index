package ee.lemonindex.inspection;

import java.time.YearMonth;

record Inspection(YearMonth inspectionMonth, String inspectionType, String decision, String faults,
		Integer vehicleId, Integer firstRegYear, String make, String model, String category, String bodyType) {

	int year() {
		return inspectionMonth.getYear();
	}

	boolean isPassengerCar() {
		return "M1".equals(category) || "M1G".equals(category);
	}

}
