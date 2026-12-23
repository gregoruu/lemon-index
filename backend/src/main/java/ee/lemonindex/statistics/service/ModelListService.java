package ee.lemonindex.statistics.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SortedMap;
import java.util.TreeMap;

import ee.lemonindex.statistics.calculation.FailureRateCalculator;
import ee.lemonindex.statistics.family.Generations;
import ee.lemonindex.statistics.family.ModelFamilies;
import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.AgeBandRate;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.GenerationSummary;
import ee.lemonindex.statistics.model.MakeModel;
import ee.lemonindex.statistics.model.MakeModels;
import ee.lemonindex.statistics.model.ModelSummary;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.YearAgeCount;
import ee.lemonindex.statistics.repository.FailureCountRepository;
import ee.lemonindex.statistics.repository.FamilyKey;
import ee.lemonindex.statistics.repository.FamilySpelling;
import ee.lemonindex.statistics.repository.FamilyYearAgeCount;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ModelListService {

	private final FailureCountRepository failureCountRepository;

	private final ModelFamilies modelFamilies;

	private final Generations generations;

	ModelListService(FailureCountRepository failureCountRepository, ModelFamilies modelFamilies,
			Generations generations) {
		this.failureCountRepository = failureCountRepository;
		this.modelFamilies = modelFamilies;
		this.generations = generations;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public List<ModelSummary> models() {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return List.of();
		}
		List<FamilyYearAgeCount> counts = failureCountRepository.countsByFamilyYearAndAge(years);
		List<FamilySpelling> spellings = failureCountRepository.familySpellings(years);
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		Map<FamilyKey, List<AgeBandFailureRate>> ageBandsByFamily = ageBandsByFamily(counts, allCounts);
		Map<FamilyKey, FamilySpelling> mostCommonSpellings = mostCommonSpellings(spellings);
		List<ModelSummary> summaries = new ArrayList<>();
		for (Map.Entry<FamilyKey, List<AgeBandFailureRate>> familyAgeBands : ageBandsByFamily.entrySet()) {
			FamilySpelling spelling = mostCommonSpellings.get(familyAgeBands.getKey());
			ModelSummary summary = summary(spelling, familyAgeBands.getValue());
			summaries.add(summary);
		}
		summaries.sort(byInspectionResults());
		return summaries;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<MakeModels> forMake(String makeSlug) {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		List<FamilyYearAgeCount> counts = failureCountRepository.countsByFamilyYearAndAge(makeSlug, years);
		if (counts.isEmpty()) {
			return Optional.empty();
		}
		List<FamilySpelling> spellings = failureCountRepository.familySpellings(makeSlug, years);
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		Map<FamilyKey, List<AgeBandFailureRate>> ageBandsByFamily = ageBandsByFamily(counts, allCounts);
		if (ageBandsByFamily.isEmpty()) {
			return Optional.empty();
		}
		String make = makeName(spellings);
		List<MakeModel> models = makeModels(spellings, ageBandsByFamily);
		MakeModels makeModels = new MakeModels(make, makeSlug, models);
		return Optional.of(makeModels);
	}

	private String makeName(List<FamilySpelling> spellings) {
		SortedMap<String, Long> vehiclesByMake = vehiclesByMake(spellings);
		String mostCommonMake = vehiclesByMake.firstKey();
		for (String make : vehiclesByMake.keySet()) {
			if (vehiclesByMake.get(make) > vehiclesByMake.get(mostCommonMake)) {
				mostCommonMake = make;
			}
		}
		return modelFamilies.makeDisplayName(mostCommonMake);
	}

	private static SortedMap<String, Long> vehiclesByMake(List<FamilySpelling> spellings) {
		SortedMap<String, Long> vehiclesByMake = new TreeMap<>();
		for (FamilySpelling spelling : spellings) {
			vehiclesByMake.merge(spelling.make(), spelling.vehicles(), Long::sum);
		}
		return vehiclesByMake;
	}

	private List<MakeModel> makeModels(List<FamilySpelling> spellings,
			Map<FamilyKey, List<AgeBandFailureRate>> ageBandsByFamily) {
		Map<FamilyKey, FamilySpelling> mostCommonSpellings = mostCommonSpellings(spellings);
		List<MakeModel> models = new ArrayList<>();
		for (Map.Entry<FamilyKey, List<AgeBandFailureRate>> familyAgeBands : ageBandsByFamily.entrySet()) {
			FamilySpelling spelling = mostCommonSpellings.get(familyAgeBands.getKey());
			MakeModel model = makeModel(spelling, familyAgeBands.getValue());
			models.add(model);
		}
		models.sort(byRatio());
		return models;
	}

	private MakeModel makeModel(FamilySpelling spelling, List<AgeBandFailureRate> ageBands) {
		String model = modelFamilies.displayName(spelling.make(), spelling.family());
		long inspectionResults = inspectionResults(ageBands);
		OverallComparison overall = FailureRateCalculator.overall(ageBands).orElse(null);
		List<AgeBandRate> rates = rates(ageBands);
		return new MakeModel(model, spelling.familySlug(), inspectionResults, overall, rates);
	}

	private static Comparator<MakeModel> byRatio() {
		Comparator<OverallComparison> lowestRatioFirst = Comparator.comparingDouble(OverallComparison::ratio);
		Comparator<OverallComparison> withoutRatioLast = Comparator.nullsLast(lowestRatioFirst);
		return Comparator.comparing(MakeModel::overall, withoutRatioLast).thenComparing(MakeModel::modelSlug);
	}

	private ModelSummary summary(FamilySpelling spelling, List<AgeBandFailureRate> ageBands) {
		String make = modelFamilies.makeDisplayName(spelling.make());
		String model = modelFamilies.displayName(spelling.make(), spelling.family());
		long inspectionResults = inspectionResults(ageBands);
		List<AgeBandRate> rates = rates(ageBands);
		List<GenerationSummary> generationSummaries = generationSummaries(spelling);
		return new ModelSummary(make, model, spelling.makeSlug(), spelling.familySlug(), inspectionResults, rates,
				generationSummaries);
	}

	private List<GenerationSummary> generationSummaries(FamilySpelling spelling) {
		String make = modelFamilies.canonicalMake(spelling.make());
		List<Generation> familyGenerations = generations.of(make, spelling.family());
		return familyGenerations.stream().map(GenerationSummary::of).toList();
	}

	private static long inspectionResults(List<AgeBandFailureRate> ageBands) {
		long results = 0;
		for (AgeBandFailureRate ageBand : ageBands) {
			results += ageBand.vehicles();
		}
		return results;
	}

	private static List<AgeBandRate> rates(List<AgeBandFailureRate> ageBands) {
		return ageBands.stream().map(ModelListService::rate).toList();
	}

	private static AgeBandRate rate(AgeBandFailureRate ageBand) {
		return new AgeBandRate(ageBand.ageBand(), ageBand.failureRate(), ageBand.averageFailureRate());
	}

	private static Comparator<ModelSummary> byInspectionResults() {
		Comparator<ModelSummary> mostResultsFirst = Comparator.comparingLong(ModelSummary::inspectionResults)
			.reversed();
		return mostResultsFirst.thenComparing(ModelSummary::makeSlug).thenComparing(ModelSummary::modelSlug);
	}

	private static Map<FamilyKey, List<AgeBandFailureRate>> ageBandsByFamily(List<FamilyYearAgeCount> counts,
			List<YearAgeCount> allCounts) {
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = countsByFamily(counts);
		Map<FamilyKey, List<AgeBandFailureRate>> ageBandsByFamily = new LinkedHashMap<>();
		for (Map.Entry<FamilyKey, List<YearAgeCount>> familyCounts : countsByFamily.entrySet()) {
			List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(familyCounts.getValue(), allCounts);
			if (!ageBands.isEmpty()) {
				ageBandsByFamily.put(familyCounts.getKey(), ageBands);
			}
		}
		return ageBandsByFamily;
	}

	private static Map<FamilyKey, List<YearAgeCount>> countsByFamily(List<FamilyYearAgeCount> counts) {
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = new LinkedHashMap<>();
		for (FamilyYearAgeCount count : counts) {
			List<YearAgeCount> familyCounts = countsByFamily.computeIfAbsent(count.family(), family -> new ArrayList<>());
			familyCounts.add(count.yearAgeCount());
		}
		return countsByFamily;
	}

	private static Map<FamilyKey, FamilySpelling> mostCommonSpellings(List<FamilySpelling> spellings) {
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
