package ee.lemonindex.statistics.calculation;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import ee.lemonindex.inspection.model.FaultCode;
import ee.lemonindex.inspection.model.PeriodicInspection;

public class FaultCounter {

	private final int year;

	private final Map<Vehicle, Set<String>> codesByVehicle = new HashMap<>();

	public FaultCounter(int year) {
		this.year = year;
	}

	public void add(PeriodicInspection inspection) {
		Vehicle vehicle = vehicleOf(inspection);
		for (FaultCode fault : inspection.majorFaults()) {
			addFault(vehicle, fault);
		}
	}

	public Map<ModelAgeCode, Integer> countsByModelAgeAndCode() {
		Map<ModelAgeCode, Integer> counts = new HashMap<>();
		for (Map.Entry<Vehicle, Set<String>> vehicleCodes : codesByVehicle.entrySet()) {
			Vehicle vehicle = vehicleCodes.getKey();
			Set<String> codes = vehicleCodes.getValue();
			for (String code : codes) {
				ModelAgeCode modelAgeCode = modelAgeCodeOf(vehicle, code);
				int count = counts.getOrDefault(modelAgeCode, 0);
				counts.put(modelAgeCode, count + 1);
			}
		}
		return counts;
	}

	private void addFault(Vehicle vehicle, FaultCode fault) {
		Optional<String> group = fault.group();
		if (group.isEmpty() || !isCountedGroup(group.get())) {
			return;
		}
		Set<String> codes = codesByVehicle.computeIfAbsent(vehicle, newVehicle -> new HashSet<>());
		codes.add(group.get());
		Optional<String> subgroup = fault.subgroup();
		subgroup.ifPresent(codes::add);
	}

	private boolean isCountedGroup(String group) {
		int number = Integer.parseInt(group);
		return number <= 8;
	}

	private Vehicle vehicleOf(PeriodicInspection inspection) {
		return new Vehicle(inspection.vehicleId(), inspection.make(), inspection.model(), inspection.firstRegYear());
	}

	private ModelAgeCode modelAgeCodeOf(Vehicle vehicle, String code) {
		int vehicleAge = year - vehicle.firstRegYear();
		return new ModelAgeCode(vehicle.make(), vehicle.model(), vehicleAge, code);
	}

}
