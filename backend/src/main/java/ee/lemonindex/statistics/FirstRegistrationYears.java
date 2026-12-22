package ee.lemonindex.statistics;

record FirstRegistrationYears(int from, int to) {

	static FirstRegistrationYears all() {
		return new FirstRegistrationYears(Integer.MIN_VALUE, Integer.MAX_VALUE);
	}

	static FirstRegistrationYears of(Generation generation) {
		Integer toYear = generation.toYear();
		if (toYear == null) {
			return new FirstRegistrationYears(generation.fromYear(), Integer.MAX_VALUE);
		}
		return new FirstRegistrationYears(generation.fromYear(), toYear);
	}

	static FirstRegistrationYears before(Generation generation) {
		int lastYear = generation.fromYear() - 1;
		return new FirstRegistrationYears(Integer.MIN_VALUE, lastYear);
	}

	boolean contains(int year) {
		return year >= from && year <= to;
	}

}
