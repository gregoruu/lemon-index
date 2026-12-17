package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

class FaultGroupCalculator {

	private final long vehicles;

	private final Map<String, Long> observedByCode;

	private final Map<String, Double> expectedByCode;

	private FaultGroupCalculator(long vehicles, Map<String, Long> observedByCode,
			Map<String, Double> expectedByCode) {
		this.vehicles = vehicles;
		this.observedByCode = observedByCode;
		this.expectedByCode = expectedByCode;
	}

	static List<FaultGroup> faultGroups(List<AgeBandFailureRate> ageBands, List<AgeCount> allCounts,
			List<CodeAgeCount> modelFaultCounts, List<CodeAgeCount> allFaultCounts) {
		Map<String, Long> modelVehiclesByBand = modelVehiclesByBand(ageBands);
		Map<String, Long> allVehiclesByBand = allVehiclesByBand(allCounts);
		long vehicles = sum(modelVehiclesByBand);
		Map<String, Long> observedByCode = observedByCode(modelFaultCounts, modelVehiclesByBand);
		Map<String, Double> expectedByCode = expectedByCode(allFaultCounts, modelVehiclesByBand, allVehiclesByBand);
		FaultGroupCalculator calculator = new FaultGroupCalculator(vehicles, observedByCode, expectedByCode);
		return calculator.groupsByShare();
	}

	private List<FaultGroup> groupsByShare() {
		List<FaultGroup> groups = new ArrayList<>();
		for (int number = 0; number <= 8; number++) {
			String code = String.valueOf(number);
			FaultGroup group = group(code);
			groups.add(group);
		}
		Comparator<FaultGroup> byShareHighestFirst = Comparator.comparingDouble(FaultGroup::share).reversed();
		groups.sort(byShareHighestFirst.thenComparing(FaultGroup::code));
		return groups;
	}

	private FaultGroup group(String code) {
		CodeShare groupShare = shareOf(code);
		List<FaultSubgroup> subgroups = topSubgroups(code);
		return new FaultGroup(code, groupShare.vehiclesWithFault(), groupShare.share(), groupShare.averageShare(),
				groupShare.lower(), groupShare.upper(), subgroups);
	}

	private FaultSubgroup subgroup(String code) {
		CodeShare subgroupShare = shareOf(code);
		return new FaultSubgroup(code, subgroupShare.vehiclesWithFault(), subgroupShare.share(),
				subgroupShare.averageShare(), subgroupShare.lower(), subgroupShare.upper());
	}

	private List<FaultSubgroup> topSubgroups(String group) {
		int maximumSubgroups = 5;
		String subgroupPrefix = group + ".";
		List<FaultSubgroup> subgroups = new ArrayList<>();
		for (Map.Entry<String, Long> codeObserved : observedByCode.entrySet()) {
			String code = codeObserved.getKey();
			long observed = codeObserved.getValue();
			if (code.startsWith(subgroupPrefix) && observed > 0) {
				FaultSubgroup subgroup = subgroup(code);
				subgroups.add(subgroup);
			}
		}
		Comparator<FaultSubgroup> byShareHighestFirst = Comparator.comparingDouble(FaultSubgroup::share).reversed();
		subgroups.sort(byShareHighestFirst.thenComparing(FaultSubgroup::code));
		int shownSubgroups = Math.min(maximumSubgroups, subgroups.size());
		return subgroups.subList(0, shownSubgroups);
	}

	private CodeShare shareOf(String code) {
		long vehiclesWithFault = observedByCode.getOrDefault(code, 0L);
		double expectedVehiclesWithFault = expectedByCode.getOrDefault(code, 0.0);
		double share = (double) vehiclesWithFault / vehicles;
		double averageShare = expectedVehiclesWithFault / vehicles;
		ConfidenceInterval interval = ConfidenceInterval.byar(vehiclesWithFault, vehicles);
		double lower = interval.lower();
		double upper = interval.upper();
		return new CodeShare(vehiclesWithFault, share, averageShare, lower, upper);
	}

	private static Map<String, Long> modelVehiclesByBand(List<AgeBandFailureRate> ageBands) {
		Map<String, Long> vehiclesByBand = new HashMap<>();
		for (AgeBandFailureRate ageBand : ageBands) {
			vehiclesByBand.put(ageBand.ageBand(), ageBand.vehicles());
		}
		return vehiclesByBand;
	}

	private static Map<String, Long> allVehiclesByBand(List<AgeCount> allCounts) {
		Map<String, Long> vehiclesByBand = new HashMap<>();
		for (AgeCount count : allCounts) {
			Optional<String> band = bandOf(count.vehicleAge());
			if (band.isPresent()) {
				vehiclesByBand.merge(band.get(), count.vehicles(), Long::sum);
			}
		}
		return vehiclesByBand;
	}

	private static Map<String, Long> observedByCode(List<CodeAgeCount> modelFaultCounts,
			Map<String, Long> modelVehiclesByBand) {
		Map<String, Long> observedByCode = new HashMap<>();
		for (CodeAgeCount count : modelFaultCounts) {
			Optional<String> band = bandOf(count.vehicleAge());
			if (band.isPresent() && modelVehiclesByBand.containsKey(band.get())) {
				observedByCode.merge(count.code(), count.vehiclesWithFault(), Long::sum);
			}
		}
		return observedByCode;
	}

	private static Map<String, Double> expectedByCode(List<CodeAgeCount> allFaultCounts,
			Map<String, Long> modelVehiclesByBand, Map<String, Long> allVehiclesByBand) {
		Map<String, Double> expectedByCode = new HashMap<>();
		for (CodeAgeCount count : allFaultCounts) {
			Optional<String> band = bandOf(count.vehicleAge());
			if (band.isPresent() && modelVehiclesByBand.containsKey(band.get())) {
				long modelVehicles = modelVehiclesByBand.get(band.get());
				long allVehicles = allVehiclesByBand.get(band.get());
				double averageShareOfAge = (double) count.vehiclesWithFault() / allVehicles;
				double expected = modelVehicles * averageShareOfAge;
				expectedByCode.merge(count.code(), expected, Double::sum);
			}
		}
		return expectedByCode;
	}

	private static Optional<String> bandOf(int vehicleAge) {
		Optional<AgeBand> band = AgeBand.of(vehicleAge);
		return band.map(AgeBand::label);
	}

	private static long sum(Map<String, Long> vehiclesByBand) {
		long vehicles = 0;
		for (long bandVehicles : vehiclesByBand.values()) {
			vehicles += bandVehicles;
		}
		return vehicles;
	}

	private record CodeShare(long vehiclesWithFault, double share, double averageShare, double lower,
			double upper) {
	}

}
