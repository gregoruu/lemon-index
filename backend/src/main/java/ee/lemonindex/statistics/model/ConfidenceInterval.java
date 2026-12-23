package ee.lemonindex.statistics.model;

public record ConfidenceInterval(double lower, double upper) {

	public static ConfidenceInterval wilson(long failed, long total) {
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

	public static ConfidenceInterval byar(long observed, double expected) {
		double lower = byarLower(observed, expected);
		double upper = byarUpper(observed, expected);
		return new ConfidenceInterval(lower, upper);
	}

	private static double byarLower(long observed, double expected) {
		if (observed == 0) {
			return 0;
		}
		double z = 1.96;
		double count = observed;
		double base = 1 - 1 / (9 * count) - z / (3 * Math.sqrt(count));
		return count / expected * Math.pow(base, 3);
	}

	private static double byarUpper(long observed, double expected) {
		double z = 1.96;
		double count = observed + 1;
		double base = 1 - 1 / (9 * count) + z / (3 * Math.sqrt(count));
		return count / expected * Math.pow(base, 3);
	}

}
