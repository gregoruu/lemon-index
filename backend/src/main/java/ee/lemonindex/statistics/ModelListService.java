package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModelListService {

	private final FailureCountRepository failureCountRepository;

	private final ModelFamilies modelFamilies;

	ModelListService(FailureCountRepository failureCountRepository, ModelFamilies modelFamilies) {
		this.failureCountRepository = failureCountRepository;
		this.modelFamilies = modelFamilies;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public List<ModelSummary> models() {
		List<Integer> years = failureCountRepository.importedFullYears();
		if (years.isEmpty()) {
			return List.of();
		}
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = countsByFamily(years);
		Map<FamilyKey, FamilySpelling> spellings = mostCommonSpellings(years);
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		List<ModelSummary> summaries = new ArrayList<>();
		for (Map.Entry<FamilyKey, List<YearAgeCount>> familyCounts : countsByFamily.entrySet()) {
			List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(familyCounts.getValue(), allCounts);
			if (ageBands.isEmpty()) {
				continue;
			}
			FamilySpelling spelling = spellings.get(familyCounts.getKey());
			ModelSummary summary = summary(spelling, ageBands);
			summaries.add(summary);
		}
		summaries.sort(byInspectionResults());
		return summaries;
	}

	private ModelSummary summary(FamilySpelling spelling, List<AgeBandFailureRate> ageBands) {
		String make = modelFamilies.makeDisplayName(spelling.make());
		String model = modelFamilies.displayName(spelling.make(), spelling.family());
		long inspectionResults = inspectionResults(ageBands);
		List<AgeBandRate> rates = ageBands.stream().map(ModelListService::rate).toList();
		return new ModelSummary(make, model, spelling.makeSlug(), spelling.familySlug(), inspectionResults, rates);
	}

	private static long inspectionResults(List<AgeBandFailureRate> ageBands) {
		long results = 0;
		for (AgeBandFailureRate ageBand : ageBands) {
			results += ageBand.vehicles();
		}
		return results;
	}

	private static AgeBandRate rate(AgeBandFailureRate ageBand) {
		return new AgeBandRate(ageBand.ageBand(), ageBand.failureRate(), ageBand.averageFailureRate());
	}

	private static Comparator<ModelSummary> byInspectionResults() {
		Comparator<ModelSummary> mostResultsFirst = Comparator.comparingLong(ModelSummary::inspectionResults)
			.reversed();
		return mostResultsFirst.thenComparing(ModelSummary::makeSlug).thenComparing(ModelSummary::modelSlug);
	}

	private Map<FamilyKey, List<YearAgeCount>> countsByFamily(List<Integer> years) {
		List<FamilyYearAgeCount> counts = failureCountRepository.countsByFamilyYearAndAge(years);
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = new LinkedHashMap<>();
		for (FamilyYearAgeCount count : counts) {
			List<YearAgeCount> familyCounts = countsByFamily.computeIfAbsent(count.family(), family -> new ArrayList<>());
			familyCounts.add(count.yearAgeCount());
		}
		return countsByFamily;
	}

	private Map<FamilyKey, FamilySpelling> mostCommonSpellings(List<Integer> years) {
		List<FamilySpelling> spellings = failureCountRepository.familySpellings(years);
		Map<FamilyKey, FamilySpelling> mostCommon = new LinkedHashMap<>();
		for (FamilySpelling spelling : spellings) {
			FamilySpelling current = mostCommon.get(spelling.key());
			if (current == null || spelling.vehicles() > current.vehicles()) {
				mostCommon.put(spelling.key(), spelling);
			}
		}
		return mostCommon;
	}

}
