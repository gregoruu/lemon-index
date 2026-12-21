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

	static List<FaultGroup> faultGroups(List<AgeBandFailureRate> ageBands, List<YearAgeCount> allCounts,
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
		Comparator<FaultGroup> byShareThenCode = byShareHighestFirst.thenComparing(FaultGroup::code);
		groups.sort(byShareThenCode);
		return groups;
	}

	private FaultGroup group(String code) {
		CodeShare groupShare = shareOf(code);
		List<FaultSubgroup> subgroups = topSubgroups(code);
		return new FaultGroup(code, groupShare.vehiclesWithFault(), vehicles, groupShare.share(),
				groupShare.averageShare(), groupShare.lower(), groupShare.upper(), subgroups);
	}

	private FaultSubgroup subgroup(String code) {
		CodeShare subgroupShare = shareOf(code);
		return new FaultSubgroup(code, subgroupShare.vehiclesWithFault(), vehicles, subgroupShare.share(),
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
		Comparator<FaultSubgroup> byShareThenCode = byShareHighestFirst.thenComparing(FaultSubgroup::code);
		subgroups.sort(byShareThenCode);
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
			String band = ageBand.ageBand();
			long vehicles = ageBand.vehicles();
			vehiclesByBand.put(band, vehicles);
		}
		return vehiclesByBand;
	}

	private static Map<String, Long> allVehiclesByBand(List<YearAgeCount> allCounts) {
		Map<String, Long> vehiclesByBand = new HashMap<>();
		for (YearAgeCount count : allCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<String> band = bandOf(vehicleAge);
			if (band.isPresent()) {
				String label = band.get();
				long vehicles = count.vehicles();
				vehiclesByBand.merge(label, vehicles, Long::sum);
			}
		}
		return vehiclesByBand;
	}

	private static Map<String, Long> observedByCode(List<CodeAgeCount> modelFaultCounts,
			Map<String, Long> modelVehiclesByBand) {
		Map<String, Long> observedByCode = new HashMap<>();
		for (CodeAgeCount count : modelFaultCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<String> shownBand = bandOf(vehicleAge).filter(modelVehiclesByBand::containsKey);
			if (shownBand.isPresent()) {
				String code = count.code();
				long vehiclesWithFault = count.vehiclesWithFault();
				observedByCode.merge(code, vehiclesWithFault, Long::sum);
			}
		}
		return observedByCode;
	}

	private static Map<String, Double> expectedByCode(List<CodeAgeCount> allFaultCounts,
			Map<String, Long> modelVehiclesByBand, Map<String, Long> allVehiclesByBand) {
		Map<String, Double> expectedByCode = new HashMap<>();
		for (CodeAgeCount count : allFaultCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<String> shownBand = bandOf(vehicleAge).filter(modelVehiclesByBand::containsKey);
			if (shownBand.isPresent()) {
				String band = shownBand.get();
				long modelVehicles = modelVehiclesByBand.get(band);
				long allVehicles = allVehiclesByBand.get(band);
				double averageShareOfAge = (double) count.vehiclesWithFault() / allVehicles;
				double expected = modelVehicles * averageShareOfAge;
				String code = count.code();
				expectedByCode.merge(code, expected, Double::sum);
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
