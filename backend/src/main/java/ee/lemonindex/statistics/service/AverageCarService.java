package ee.lemonindex.statistics.service;

import java.util.List;

import ee.lemonindex.statistics.calculation.AverageCarCalculator;
import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AverageCar;
import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.YearAgeCount;
import ee.lemonindex.statistics.repository.FailureCountRepository;
import ee.lemonindex.statistics.repository.FaultCountRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AverageCarService {

	private final FailureCountRepository failureCountRepository;

	private final FaultCountRepository faultCountRepository;

	AverageCarService(FailureCountRepository failureCountRepository, FaultCountRepository faultCountRepository) {
		this.failureCountRepository = failureCountRepository;
		this.faultCountRepository = faultCountRepository;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public AverageCar averageCar() {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return new AverageCar(List.of(), List.of());
		}
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		String oneDigitCodes = "_";
		List<CodeAgeCount> allFaultCounts = faultCountRepository.allModelCountsByYearCodeAndAge(years, oneDigitCodes);
		List<AgeFailureRate> ages = AverageCarCalculator.ages(allCounts, allFaultCounts);
		return new AverageCar(years, ages);
	}

}
