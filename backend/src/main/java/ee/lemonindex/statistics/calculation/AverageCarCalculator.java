package ee.lemonindex.statistics.calculation;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AgeFaultShare;
import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.YearAgeCount;

public class AverageCarCalculator {

	public static List<AgeFailureRate> ages(List<YearAgeCount> allCounts, List<CodeAgeCount> allFaultCounts) {
		SortedMap<Integer, BandCount> countsByAge = countsByAge(allCounts);
		Map<Integer, SortedMap<String, Long>> faultsByAge = faultsByAge(allFaultCounts);
		long minimumVehicles = 100;
		List<AgeFailureRate> ages = new ArrayList<>();
		for (Map.Entry<Integer, BandCount> ageCount : countsByAge.entrySet()) {
			BandCount count = ageCount.getValue();
			if (count.vehicles() >= minimumVehicles) {
				int vehicleAge = ageCount.getKey();
				SortedMap<String, Long> faults = faultsByAge.getOrDefault(vehicleAge, new TreeMap<>());
				List<AgeFaultShare> faultGroups = faultShares(faults, count.vehicles());
				AgeFailureRate age = new AgeFailureRate(vehicleAge, count.vehicles(), count.failureRate(), faultGroups);
				ages.add(age);
			}
		}
		return ages;
	}

	private static Map<Integer, SortedMap<String, Long>> faultsByAge(List<CodeAgeCount> faultCounts) {
		Map<Integer, SortedMap<String, Long>> faultsByAge = new HashMap<>();
		for (CodeAgeCount count : faultCounts) {
			SortedMap<String, Long> faults = faultsByAge.computeIfAbsent(count.vehicleAge(), age -> new TreeMap<>());
			faults.merge(count.code(), count.vehiclesWithFault(), Long::sum);
		}
		return faultsByAge;
	}

	private static List<AgeFaultShare> faultShares(SortedMap<String, Long> faults, long vehicles) {
		List<AgeFaultShare> faultShares = new ArrayList<>();
		for (Map.Entry<String, Long> fault : faults.entrySet()) {
			double share = (double) fault.getValue() / vehicles;
			AgeFaultShare faultShare = new AgeFaultShare(fault.getKey(), share);
			faultShares.add(faultShare);
		}
		return faultShares;
	}

	private static SortedMap<Integer, BandCount> countsByAge(List<YearAgeCount> counts) {
		int youngestAge = 4;
		SortedMap<Integer, BandCount> countsByAge = new TreeMap<>();
		for (YearAgeCount count : counts) {
			int age = count.vehicleAge();
			if (age >= youngestAge) {
				BandCount noVehicles = new BandCount(0, 0);
				BandCount ageCount = countsByAge.getOrDefault(age, noVehicles);
				BandCount ageCountWithYear = ageCount.add(count);
				countsByAge.put(age, ageCountWithYear);
			}
		}
		return countsByAge;
	}

}
