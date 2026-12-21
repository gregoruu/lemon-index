package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

class FailureRateCalculator {

	static List<AgeBandFailureRate> ageBands(List<YearAgeCount> modelCounts, List<YearAgeCount> allCounts) {
		SortedMap<AgeBand, BandCount> modelBands = countsByBand(modelCounts);
		SortedMap<AgeBand, BandCount> allBands = countsByBand(allCounts);
		long minimumVehicles = 100;
		List<AgeBandFailureRate> ageBands = new ArrayList<>();
		for (Map.Entry<AgeBand, BandCount> modelBand : modelBands.entrySet()) {
			AgeBand band = modelBand.getKey();
			BandCount count = modelBand.getValue();
			if (count.vehicles() >= minimumVehicles) {
				BandCount allModels = allBands.get(band);
				AgeBandFailureRate failureRate = failureRate(band, count, allModels);
				ageBands.add(failureRate);
			}
		}
		return ageBands;
	}

	static Optional<OverallComparison> overall(List<AgeBandFailureRate> ageBands) {
		double expectedFailedVehicles = expectedFailedVehicles(ageBands);
		if (expectedFailedVehicles == 0) {
			return Optional.empty();
		}
		long failedVehicles = failedVehicles(ageBands);
		double ratio = failedVehicles / expectedFailedVehicles;
		ConfidenceInterval interval = ConfidenceInterval.byar(failedVehicles, expectedFailedVehicles);
		double lower = interval.lower();
		double upper = interval.upper();
		double averageCarRatio = 1;
		Comparison comparison = Comparison.of(interval, averageCarRatio);
		OverallComparison overall = new OverallComparison(failedVehicles, expectedFailedVehicles, ratio, lower, upper,
				comparison);
		return Optional.of(overall);
	}

	private static long failedVehicles(List<AgeBandFailureRate> ageBands) {
		long failedVehicles = 0;
		for (AgeBandFailureRate ageBand : ageBands) {
			failedVehicles += ageBand.failedVehicles();
		}
		return failedVehicles;
	}

	private static double expectedFailedVehicles(List<AgeBandFailureRate> ageBands) {
		double expectedFailedVehicles = 0;
		for (AgeBandFailureRate ageBand : ageBands) {
			double expectedInBand = ageBand.vehicles() * ageBand.averageFailureRate();
			expectedFailedVehicles += expectedInBand;
		}
		return expectedFailedVehicles;
	}

	private static SortedMap<AgeBand, BandCount> countsByBand(List<YearAgeCount> counts) {
		SortedMap<AgeBand, BandCount> countsByBand = new TreeMap<>();
		for (YearAgeCount count : counts) {
			int vehicleAge = count.vehicleAge();
			Optional<AgeBand> band = AgeBand.of(vehicleAge);
			if (band.isPresent()) {
				AgeBand ageBand = band.get();
				BandCount noVehicles = new BandCount(0, 0);
				BandCount bandCount = countsByBand.getOrDefault(ageBand, noVehicles);
				BandCount bandCountWithAge = bandCount.add(count);
				countsByBand.put(ageBand, bandCountWithAge);
			}
		}
		return countsByBand;
	}

	private static AgeBandFailureRate failureRate(AgeBand band, BandCount count, BandCount allModels) {
		String label = band.label();
		long vehicles = count.vehicles();
		long failedVehicles = count.failedVehicles();
		double failureRate = count.failureRate();
		ConfidenceInterval interval = ConfidenceInterval.wilson(failedVehicles, vehicles);
		double lower = interval.lower();
		double upper = interval.upper();
		double averageFailureRate = allModels.failureRate();
		Comparison comparison = Comparison.of(interval, averageFailureRate);
		return new AgeBandFailureRate(label, vehicles, failedVehicles, failureRate, lower, upper, averageFailureRate,
				comparison);
	}

}
