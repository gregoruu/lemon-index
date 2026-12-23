package ee.lemonindex.statistics.calculation;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.ConfidenceInterval;
import ee.lemonindex.statistics.model.FaultGroup;
import ee.lemonindex.statistics.model.FaultSubgroup;
import ee.lemonindex.statistics.model.YearAge;
import ee.lemonindex.statistics.model.YearAgeCount;

public class FaultGroupCalculator {

	private final long vehicles;

	private final Map<String, Long> observedByCode;

	private final Map<String, Double> expectedByCode;

	private FaultGroupCalculator(long vehicles, Map<String, Long> observedByCode,
			Map<String, Double> expectedByCode) {
		this.vehicles = vehicles;
		this.observedByCode = observedByCode;
		this.expectedByCode = expectedByCode;
	}

	public static List<FaultGroup> faultGroups(List<AgeBandFailureRate> ageBands, List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts, List<CodeAgeCount> modelFaultCounts, List<CodeAgeCount> allFaultCounts) {
		FaultGroupCalculator calculator = calculator(ageBands, modelCounts, allCounts, modelFaultCounts,
				allFaultCounts);
		return calculator.groupsByShare();
	}

	public static List<FaultSubgroup> topSubgroups(List<AgeBandFailureRate> ageBands, List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts, List<CodeAgeCount> modelSubgroupCounts,
			List<CodeAgeCount> allSubgroupCounts) {
		FaultGroupCalculator calculator = calculator(ageBands, modelCounts, allCounts, modelSubgroupCounts,
				allSubgroupCounts);
		return calculator.topSubgroups();
	}

	private static FaultGroupCalculator calculator(List<AgeBandFailureRate> ageBands, List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts, List<CodeAgeCount> modelFaultCounts, List<CodeAgeCount> allFaultCounts) {
		Set<String> shownBands = shownBands(ageBands);
		long vehicles = vehicles(ageBands);
		Map<YearAge, Long> modelVehicles = vehiclesByYearAndAge(modelCounts);
		Map<YearAge, Long> allVehicles = vehiclesByYearAndAge(allCounts);
		Map<String, Long> observedByCode = observedByCode(modelFaultCounts, shownBands);
		Map<String, Double> expectedByCode = expectedByCode(allFaultCounts, shownBands, modelVehicles, allVehicles);
		return new FaultGroupCalculator(vehicles, observedByCode, expectedByCode);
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
		return new FaultGroup(code, groupShare.vehiclesWithFault(), vehicles, groupShare.share(),
				groupShare.averageShare(), groupShare.lower(), groupShare.upper());
	}

	private FaultSubgroup subgroup(String code) {
		CodeShare subgroupShare = shareOf(code);
		return new FaultSubgroup(code, subgroupShare.vehiclesWithFault(), vehicles, subgroupShare.share(),
				subgroupShare.averageShare(), subgroupShare.lower(), subgroupShare.upper());
	}

	private List<FaultSubgroup> topSubgroups() {
		int maximumSubgroups = 5;
		List<FaultSubgroup> subgroups = new ArrayList<>();
		for (Map.Entry<String, Long> codeObserved : observedByCode.entrySet()) {
			String code = codeObserved.getKey();
			long observed = codeObserved.getValue();
			if (observed > 0) {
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

	private static Set<String> shownBands(List<AgeBandFailureRate> ageBands) {
		Set<String> shownBands = new HashSet<>();
		for (AgeBandFailureRate ageBand : ageBands) {
			String band = ageBand.ageBand();
			shownBands.add(band);
		}
		return shownBands;
	}

	private static long vehicles(List<AgeBandFailureRate> ageBands) {
		long vehicles = 0;
		for (AgeBandFailureRate ageBand : ageBands) {
			vehicles += ageBand.vehicles();
		}
		return vehicles;
	}

	private static Map<YearAge, Long> vehiclesByYearAndAge(List<YearAgeCount> counts) {
		Map<YearAge, Long> vehiclesByYearAndAge = new HashMap<>();
		for (YearAgeCount count : counts) {
			YearAge yearAge = count.yearAge();
			long vehicles = count.vehicles();
			vehiclesByYearAndAge.put(yearAge, vehicles);
		}
		return vehiclesByYearAndAge;
	}

	private static Map<String, Long> observedByCode(List<CodeAgeCount> modelFaultCounts, Set<String> shownBands) {
		Map<String, Long> observedByCode = new HashMap<>();
		for (CodeAgeCount count : modelFaultCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<String> shownBand = bandOf(vehicleAge).filter(shownBands::contains);
			if (shownBand.isPresent()) {
				String code = count.code();
				long vehiclesWithFault = count.vehiclesWithFault();
				observedByCode.merge(code, vehiclesWithFault, Long::sum);
			}
		}
		return observedByCode;
	}

	private static Map<String, Double> expectedByCode(List<CodeAgeCount> allFaultCounts, Set<String> shownBands,
			Map<YearAge, Long> modelVehicles, Map<YearAge, Long> allVehicles) {
		Map<String, Double> expectedByCode = new HashMap<>();
		for (CodeAgeCount count : allFaultCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<String> shownBand = bandOf(vehicleAge).filter(shownBands::contains);
			if (shownBand.isPresent()) {
				YearAge yearAge = count.yearAge();
				long modelVehiclesOfYearAndAge = modelVehicles.getOrDefault(yearAge, 0L);
				long allVehiclesOfYearAndAge = allVehicles.get(yearAge);
				double averageShareOfYearAndAge = (double) count.vehiclesWithFault() / allVehiclesOfYearAndAge;
				double expected = modelVehiclesOfYearAndAge * averageShareOfYearAndAge;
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

	private record CodeShare(long vehiclesWithFault, double share, double averageShare, double lower,
			double upper) {
	}

}
