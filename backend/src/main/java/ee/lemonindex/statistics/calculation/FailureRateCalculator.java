package ee.lemonindex.statistics.calculation;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.ConfidenceInterval;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.YearAge;
import ee.lemonindex.statistics.model.YearAgeCount;

public class FailureRateCalculator {

	public static List<AgeBandFailureRate> ageBands(List<YearAgeCount> modelCounts, List<YearAgeCount> allCounts) {
		SortedMap<AgeBand, BandCount> modelBands = countsByBand(modelCounts);
		Map<AgeBand, Double> expectedByBand = expectedFailedVehiclesByBand(modelCounts, allCounts);
		long minimumVehicles = 100;
		List<AgeBandFailureRate> ageBands = new ArrayList<>();
		for (Map.Entry<AgeBand, BandCount> modelBand : modelBands.entrySet()) {
			AgeBand band = modelBand.getKey();
			BandCount count = modelBand.getValue();
			if (count.vehicles() >= minimumVehicles) {
				double expectedFailedVehicles = expectedByBand.get(band);
				AgeBandFailureRate failureRate = failureRate(band, count, expectedFailedVehicles);
				ageBands.add(failureRate);
			}
		}
		return ageBands;
	}

	public static Optional<OverallComparison> overall(List<AgeBandFailureRate> ageBands) {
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

	private static Map<AgeBand, Double> expectedFailedVehiclesByBand(List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts) {
		Map<YearAge, Double> averageFailureRates = averageFailureRates(allCounts);
		Map<AgeBand, Double> expectedByBand = new HashMap<>();
		for (YearAgeCount count : modelCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<AgeBand> band = AgeBand.of(vehicleAge);
			if (band.isPresent()) {
				AgeBand ageBand = band.get();
				YearAge yearAge = count.yearAge();
				double averageFailureRate = averageFailureRates.get(yearAge);
				double expected = count.vehicles() * averageFailureRate;
				expectedByBand.merge(ageBand, expected, Double::sum);
			}
		}
		return expectedByBand;
	}

	static Map<YearAge, Double> averageFailureRates(List<YearAgeCount> allCounts) {
		Map<YearAge, Double> averageFailureRates = new HashMap<>();
		for (YearAgeCount count : allCounts) {
			YearAge yearAge = count.yearAge();
			double failureRate = count.failureRate();
			averageFailureRates.put(yearAge, failureRate);
		}
		return averageFailureRates;
	}

	private static AgeBandFailureRate failureRate(AgeBand band, BandCount count, double expectedFailedVehicles) {
		String label = band.label();
		long vehicles = count.vehicles();
		long failedVehicles = count.failedVehicles();
		double failureRate = count.failureRate();
		ConfidenceInterval interval = ConfidenceInterval.wilson(failedVehicles, vehicles);
		double lower = interval.lower();
		double upper = interval.upper();
		double averageFailureRate = expectedFailedVehicles / vehicles;
		Comparison comparison = Comparison.of(interval, averageFailureRate);
		return new AgeBandFailureRate(label, vehicles, failedVehicles, failureRate, lower, upper, averageFailureRate,
				comparison);
	}

}
