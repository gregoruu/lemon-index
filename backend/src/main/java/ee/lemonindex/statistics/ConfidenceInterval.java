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
		double lower = Math.max(0, center - margin);
		double upper = Math.min(1, center + margin);
		return new ConfidenceInterval(lower, upper);
	}

}
