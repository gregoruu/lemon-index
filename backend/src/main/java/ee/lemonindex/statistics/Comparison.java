package ee.lemonindex.statistics;

public enum Comparison {

	BETTER,
	ABOUT_AVERAGE,
	WORSE;

	static Comparison of(ConfidenceInterval interval, double average) {
		if (interval.upper() < average) {
			return BETTER;
		}
		if (interval.lower() > average) {
			return WORSE;
		}
		return ABOUT_AVERAGE;
	}

}
