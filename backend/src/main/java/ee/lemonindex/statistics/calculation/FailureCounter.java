package ee.lemonindex.statistics.calculation;

import java.util.HashMap;
import java.util.Map;

import ee.lemonindex.inspection.model.PeriodicInspection;

public class FailureCounter {

	private final int year;

	private final Map<Vehicle, Boolean> failedByVehicle = new HashMap<>();

	public FailureCounter(int year) {
		this.year = year;
	}

	public void add(PeriodicInspection inspection) {
		Vehicle vehicle = vehicleOf(inspection);
		boolean failedEarlier = failedByVehicle.getOrDefault(vehicle, false);
		boolean failed = failedEarlier || inspection.failed();
		failedByVehicle.put(vehicle, failed);
	}

	public Map<ModelAge, FailureCount> countsByModelAndAge() {
		Map<ModelAge, FailureCount> counts = new HashMap<>();
		for (Map.Entry<Vehicle, Boolean> vehicleResult : failedByVehicle.entrySet()) {
			Vehicle vehicle = vehicleResult.getKey();
			boolean failed = vehicleResult.getValue();
			ModelAge modelAge = modelAgeOf(vehicle);
			FailureCount noVehicles = new FailureCount(0, 0);
			FailureCount count = counts.getOrDefault(modelAge, noVehicles);
			FailureCount countWithVehicle = count.addVehicle(failed);
			counts.put(modelAge, countWithVehicle);
		}
		return counts;
	}

	private Vehicle vehicleOf(PeriodicInspection inspection) {
		return new Vehicle(inspection.vehicleId(), inspection.make(), inspection.model(), inspection.firstRegYear());
	}

	private ModelAge modelAgeOf(Vehicle vehicle) {
		int vehicleAge = year - vehicle.firstRegYear();
		return new ModelAge(vehicle.make(), vehicle.model(), vehicleAge);
	}

}
