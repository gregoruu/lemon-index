package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

class FailureRateCalculator {

	static List<AgeBandFailureRate> ageBands(List<AgeCount> modelCounts, List<AgeCount> allCounts) {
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

	private static SortedMap<AgeBand, BandCount> countsByBand(List<AgeCount> counts) {
		SortedMap<AgeBand, BandCount> countsByBand = new TreeMap<>();
		for (AgeCount count : counts) {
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
