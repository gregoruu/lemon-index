package ee.lemonindex.statistics;

record ConfidenceInterval(double lower, double upper) {

	static ConfidenceInterval wilson(long failed, long total) {
		double z = 1.96;
		double zSquared = z * z;
		double n = total;
		double rate = failed / n;
		double denominator = 1 + zSquared / n;
		double center = (rate + zSquared / (2 * n)) / denominator;
		double variance = rate * (1 - rate) / n + zSquared / (4 * n * n);
		double margin = z * Math.sqrt(variance) / denominator;
		double lower = center - margin;
		if (failed == 0) {
			lower = 0;
		}
		double upper = center + margin;
		if (failed == total) {
			upper = 1;
		}
		return new ConfidenceInterval(lower, upper);
	}

}
