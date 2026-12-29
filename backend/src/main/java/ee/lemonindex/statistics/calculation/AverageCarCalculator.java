package ee.lemonindex.statistics.calculation;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;

import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.YearAgeCount;

public class AverageCarCalculator {

	public static List<AgeFailureRate> ages(List<YearAgeCount> allCounts) {
		SortedMap<Integer, BandCount> countsByAge = countsByAge(allCounts);
		long minimumVehicles = 100;
		List<AgeFailureRate> ages = new ArrayList<>();
		for (Map.Entry<Integer, BandCount> ageCount : countsByAge.entrySet()) {
			BandCount count = ageCount.getValue();
			if (count.vehicles() >= minimumVehicles) {
				AgeFailureRate age = new AgeFailureRate(ageCount.getKey(), count.vehicles(), count.failureRate());
				ages.add(age);
			}
		}
		return ages;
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
