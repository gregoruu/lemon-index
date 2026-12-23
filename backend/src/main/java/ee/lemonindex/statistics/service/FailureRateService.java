package ee.lemonindex.statistics.service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.calculation.FailureRateCalculator;
import ee.lemonindex.statistics.calculation.FaultGroupCalculator;
import ee.lemonindex.statistics.calculation.RegistrationYearCalculator;
import ee.lemonindex.statistics.family.Generations;
import ee.lemonindex.statistics.family.ModelFamilies;
import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.FaultGroup;
import ee.lemonindex.statistics.model.FaultSubgroup;
import ee.lemonindex.statistics.model.FirstRegistrationYears;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.ModelFailureRates;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.RegistrationYearFailureRate;
import ee.lemonindex.statistics.model.YearAgeCount;
import ee.lemonindex.statistics.repository.FailureCountRepository;
import ee.lemonindex.statistics.repository.FaultCountRepository;
import ee.lemonindex.statistics.repository.Spelling;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FailureRateService {

	private final FailureCountRepository failureCountRepository;

	private final FaultCountRepository faultCountRepository;

	private final ModelFamilies modelFamilies;

	private final Generations generations;

	FailureRateService(FailureCountRepository failureCountRepository, FaultCountRepository faultCountRepository,
			ModelFamilies modelFamilies, Generations generations) {
		this.failureCountRepository = failureCountRepository;
		this.faultCountRepository = faultCountRepository;
		this.modelFamilies = modelFamilies;
		this.generations = generations;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<ModelFailureRates> forModel(String makeSlug, String familySlug) {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		Optional<Spelling> mostCommonSpelling = mostCommonSpelling(makeSlug, familySlug, years);
		if (mostCommonSpelling.isEmpty()) {
			return Optional.empty();
		}
		Spelling spelling = mostCommonSpelling.get();
		ModelFailureRates failureRates = failureRates(makeSlug, familySlug, years, spelling, null);
		return Optional.of(failureRates);
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<ModelFailureRates> forGeneration(String makeSlug, String familySlug, String generationSlug) {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		Optional<Spelling> mostCommonSpelling = mostCommonSpelling(makeSlug, familySlug, years);
		if (mostCommonSpelling.isEmpty()) {
			return Optional.empty();
		}
		Spelling spelling = mostCommonSpelling.get();
		Optional<Generation> generation = generationOf(spelling, generationSlug);
		if (generation.isEmpty()) {
			return Optional.empty();
		}
		ModelFailureRates failureRates = failureRates(makeSlug, familySlug, years, spelling, generation.get());
		return Optional.of(failureRates);
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<List<FaultSubgroup>> faultSubgroupsOfModel(String makeSlug, String familySlug, String groupCode) {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty() || mostCommonSpelling(makeSlug, familySlug, years).isEmpty()) {
			return Optional.empty();
		}
		List<FaultSubgroup> subgroups = faultSubgroups(makeSlug, familySlug, years, null, groupCode);
		return Optional.of(subgroups);
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<List<FaultSubgroup>> faultSubgroupsOfGeneration(String makeSlug, String familySlug,
			String generationSlug, String groupCode) {
		List<Integer> years = failureCountRepository.latestFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		Optional<Spelling> spelling = mostCommonSpelling(makeSlug, familySlug, years);
		Optional<Generation> generation = spelling.flatMap(found -> generationOf(found, generationSlug));
		return generation.map(found -> faultSubgroups(makeSlug, familySlug, years, found, groupCode));
	}

	private List<FaultSubgroup> faultSubgroups(String makeSlug, String familySlug, List<Integer> years,
			Generation generation, String groupCode) {
		FirstRegistrationYears pageYears = registrationYearsOf(generation);
		List<YearAgeCount> modelCounts = failureCountRepository.countsByYearAndAge(makeSlug, familySlug, years);
		List<YearAgeCount> pageCounts = countsOf(pageYears, modelCounts);
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(pageCounts, allCounts);
		if (ageBands.isEmpty()) {
			return List.of();
		}
		String subgroupCodes = groupCode + ".%";
		List<CodeAgeCount> modelSubgroupCounts = faultCountRepository.countsByYearCodeAndAge(makeSlug, familySlug,
				years, pageYears, subgroupCodes);
		List<CodeAgeCount> allSubgroupCounts = faultCountRepository.allModelCountsByYearCodeAndAge(years,
				subgroupCodes);
		return FaultGroupCalculator.topSubgroups(ageBands, pageCounts, allCounts, modelSubgroupCounts,
				allSubgroupCounts);
	}

	private Optional<Generation> generationOf(Spelling spelling, String generationSlug) {
		List<Generation> familyGenerations = familyGenerations(spelling);
		for (Generation generation : familyGenerations) {
			if (generation.slug().equals(generationSlug)) {
				return Optional.of(generation);
			}
		}
		return Optional.empty();
	}

	private List<Generation> familyGenerations(Spelling spelling) {
		String rawMake = spelling.make();
		String family = spelling.family();
		String make = modelFamilies.canonicalMake(rawMake);
		return generations.of(make, family);
	}

	private ModelFailureRates failureRates(String makeSlug, String familySlug, List<Integer> years, Spelling spelling,
			Generation generation) {
		FirstRegistrationYears pageYears = registrationYearsOf(generation);
		List<YearAgeCount> modelCounts = failureCountRepository.countsByYearAndAge(makeSlug, familySlug, years);
		List<YearAgeCount> pageCounts = countsOf(pageYears, modelCounts);
		List<YearAgeCount> allCounts = failureCountRepository.allModelCountsByYearAndAge(years);
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(pageCounts, allCounts);
		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);
		Optional<List<FaultGroup>> faultGroups = faultGroups(makeSlug, familySlug, years, pageYears, ageBands,
				pageCounts, allCounts);
		String rawMake = spelling.make();
		String family = spelling.family();
		String make = modelFamilies.makeDisplayName(rawMake);
		String model = modelFamilies.displayName(rawMake, family);
		List<Generation> familyGenerations = familyGenerations(spelling);
		List<RegistrationYearFailureRate> registrationYears = RegistrationYearCalculator.registrationYears(pageCounts,
				allCounts, familyGenerations);
		Optional<RegistrationYearFailureRate> registrationYearTotal = RegistrationYearCalculator
			.total(registrationYears);
		RegistrationYearFailureRate registrationYearTotalOrNull = registrationYearTotal.orElse(null);
		OverallComparison overallOrNull = overall.orElse(null);
		List<FaultGroup> faultGroupsOrNull = faultGroups.orElse(null);
		return new ModelFailureRates(make, model, years, ageBands, registrationYears, registrationYearTotalOrNull,
				overallOrNull, faultGroupsOrNull, familyGenerations, generation);
	}

	private static List<YearAgeCount> countsOf(FirstRegistrationYears pageYears, List<YearAgeCount> modelCounts) {
		return modelCounts.stream().filter(count -> pageYears.contains(count.registrationYear())).toList();
	}

	private static FirstRegistrationYears registrationYearsOf(Generation generation) {
		if (generation == null) {
			return FirstRegistrationYears.all();
		}
		return FirstRegistrationYears.of(generation);
	}

	private Optional<List<FaultGroup>> faultGroups(String makeSlug, String familySlug, List<Integer> years,
			FirstRegistrationYears registrationYears, List<AgeBandFailureRate> ageBands, List<YearAgeCount> modelCounts,
			List<YearAgeCount> allCounts) {
		if (ageBands.isEmpty()) {
			return Optional.empty();
		}
		String oneDigitCodes = "_";
		List<CodeAgeCount> modelFaultCounts = faultCountRepository.countsByYearCodeAndAge(makeSlug, familySlug,
				years, registrationYears, oneDigitCodes);
		List<CodeAgeCount> allFaultCounts = faultCountRepository.allModelCountsByYearCodeAndAge(years, oneDigitCodes);
		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, modelCounts, allCounts,
				modelFaultCounts, allFaultCounts);
		return Optional.of(faultGroups);
	}

	private Optional<Spelling> mostCommonSpelling(String makeSlug, String familySlug, List<Integer> years) {
		List<Spelling> spellings = failureCountRepository.spellings(makeSlug, familySlug, years);
		Comparator<Spelling> byVehicles = Comparator.comparingLong(Spelling::vehicles);
		return spellings.stream().max(byVehicles);
	}

}
