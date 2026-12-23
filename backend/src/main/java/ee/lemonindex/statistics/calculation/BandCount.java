package ee.lemonindex.statistics.calculation;

import ee.lemonindex.statistics.model.YearAgeCount;

record BandCount(long vehicles, long failedVehicles) {

	BandCount add(YearAgeCount count) {
		long allVehicles = vehicles + count.vehicles();
		long allFailedVehicles = failedVehicles + count.failedVehicles();
		return new BandCount(allVehicles, allFailedVehicles);
	}

	double failureRate() {
		return (double) failedVehicles / vehicles;
	}

}
