package ee.lemonindex.statistics.calculation;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.ConfidenceInterval;
import ee.lemonindex.statistics.model.FirstRegistrationYears;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.RegistrationYearFailureRate;
import ee.lemonindex.statistics.model.YearAge;
import ee.lemonindex.statistics.model.YearAgeCount;

public class RegistrationYearCalculator {

	public static List<RegistrationYearFailureRate> registrationYears(List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts, List<Generation> generations) {
		List<RegistrationYearCount> newestFirst = countsByRegistrationYear(modelCounts, allCounts);
		List<RegistrationYearCount> joinedYears = new ArrayList<>();
		for (FirstRegistrationYears period : periodsNewestFirst(generations)) {
			List<RegistrationYearCount> periodYears = yearsOf(period, newestFirst);
			List<RegistrationYearCount> joinedPeriodYears = joinSmallYears(periodYears);
			joinedYears.addAll(joinedPeriodYears);
		}
		List<RegistrationYearCount> oldestFirst = joinedYears.reversed();
		return oldestFirst.stream().map(RegistrationYearCalculator::failureRate).toList();
	}

	public static Optional<RegistrationYearFailureRate> total(List<RegistrationYearFailureRate> registrationYears) {
		Optional<RegistrationYearCount> total = registrationYears.stream()
			.map(RegistrationYearCalculator::count)
			.reduce(RegistrationYearCount::join);
		return total.map(RegistrationYearCalculator::failureRate);
	}

	private static List<RegistrationYearCount> countsByRegistrationYear(List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts) {
		Map<YearAge, Double> averageFailureRates = FailureRateCalculator.averageFailureRates(allCounts);
		SortedMap<Integer, RegistrationYearCount> countsByYear = new TreeMap<>();
		for (YearAgeCount count : modelCounts) {
			int vehicleAge = count.vehicleAge();
			Optional<AgeBand> shownAge = AgeBand.of(vehicleAge);
			if (shownAge.isPresent()) {
				YearAge yearAge = count.yearAge();
				double averageFailureRate = averageFailureRates.get(yearAge);
				RegistrationYearCount yearCount = count(count, averageFailureRate);
				countsByYear.merge(yearCount.toYear(), yearCount, RegistrationYearCount::join);
			}
		}
		List<RegistrationYearCount> oldestFirst = List.copyOf(countsByYear.values());
		return oldestFirst.reversed();
	}

	private static RegistrationYearCount count(YearAgeCount count, double averageFailureRate) {
		int registrationYear = count.registrationYear();
		double expectedFailedVehicles = count.vehicles() * averageFailureRate;
		return new RegistrationYearCount(registrationYear, registrationYear, count.vehicles(), count.failedVehicles(),
				expectedFailedVehicles);
	}

	private static RegistrationYearCount count(RegistrationYearFailureRate years) {
		double expectedFailedVehicles = years.vehicles() * years.averageFailureRate();
		return new RegistrationYearCount(years.fromYear(), years.toYear(), years.vehicles(), years.failedVehicles(),
				expectedFailedVehicles);
	}

	private static List<FirstRegistrationYears> periodsNewestFirst(List<Generation> generations) {
		if (generations.isEmpty()) {
			return List.of(FirstRegistrationYears.all());
		}
		List<FirstRegistrationYears> periods = new ArrayList<>();
		for (Generation generation : generations.reversed()) {
			FirstRegistrationYears generationYears = FirstRegistrationYears.of(generation);
			periods.add(generationYears);
		}
		Generation oldestGeneration = generations.getFirst();
		FirstRegistrationYears earlierYears = FirstRegistrationYears.before(oldestGeneration);
		periods.add(earlierYears);
		return periods;
	}

	private static List<RegistrationYearCount> yearsOf(FirstRegistrationYears period,
			List<RegistrationYearCount> years) {
		return years.stream().filter(year -> period.contains(year.toYear())).toList();
	}

	private static List<RegistrationYearCount> joinSmallYears(List<RegistrationYearCount> newestFirst) {
		long minimumVehicles = 100;
		List<RegistrationYearCount> joinedYears = new ArrayList<>();
		RegistrationYearCount unfinished = null;
		for (RegistrationYearCount year : newestFirst) {
			RegistrationYearCount joined = join(unfinished, year);
			if (joined.vehicles() >= minimumVehicles) {
				joinedYears.add(joined);
				unfinished = null;
			}
			else {
				unfinished = joined;
			}
		}
		boolean hasLeftover = unfinished != null && !joinedYears.isEmpty();
		if (hasLeftover) {
			RegistrationYearCount oldest = joinedYears.removeLast();
			RegistrationYearCount oldestWithLeftover = oldest.join(unfinished);
			joinedYears.add(oldestWithLeftover);
		}
		return joinedYears;
	}

	private static RegistrationYearCount join(RegistrationYearCount unfinished, RegistrationYearCount year) {
		if (unfinished == null) {
			return year;
		}
		return unfinished.join(year);
	}

	private static RegistrationYearFailureRate failureRate(RegistrationYearCount count) {
		long vehicles = count.vehicles();
		long failedVehicles = count.failedVehicles();
		double failureRate = (double) failedVehicles / vehicles;
		ConfidenceInterval interval = ConfidenceInterval.wilson(failedVehicles, vehicles);
		double lower = interval.lower();
		double upper = interval.upper();
		double averageFailureRate = count.expectedFailedVehicles() / vehicles;
		Comparison comparison = Comparison.of(interval, averageFailureRate);
		return new RegistrationYearFailureRate(count.fromYear(), count.toYear(), vehicles, failedVehicles, failureRate,
				lower, upper, averageFailureRate, comparison);
	}

}
