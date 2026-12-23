package ee.lemonindex.statistics.calculation;

import java.util.Optional;

record AgeBand(int fromAge) implements Comparable<AgeBand> {

	static Optional<AgeBand> of(int vehicleAge) {
		if (vehicleAge < 4) {
			return Optional.empty();
		}
		if (vehicleAge >= 16) {
			AgeBand oldest = new AgeBand(16);
			return Optional.of(oldest);
		}
		int fromAge = vehicleAge - vehicleAge % 2;
		AgeBand band = new AgeBand(fromAge);
		return Optional.of(band);
	}

	String label() {
		if (fromAge == 16) {
			return "16+";
		}
		int toAge = fromAge + 1;
		return fromAge + "-" + toAge;
	}

	@Override
	public int compareTo(AgeBand other) {
		return Integer.compare(fromAge, other.fromAge);
	}

}
