package ee.lemonindex.statistics;

import java.time.Year;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class FailureRates {

	private final JdbcClient jdbcClient;

	private final ModelFamilies modelFamilies;

	private final Generations generations;

	FailureRates(JdbcClient jdbcClient, ModelFamilies modelFamilies, Generations generations) {
		this.jdbcClient = jdbcClient;
		this.modelFamilies = modelFamilies;
		this.generations = generations;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<ModelFailureRates> forModel(String makeSlug, String familySlug) {
		List<Integer> years = importedFullYears();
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
		List<Integer> years = importedFullYears();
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
		FirstRegistrationYears registrationYears = registrationYearsOf(generation);
		List<YearAgeCount> modelCounts = countsByYearAndAge(makeSlug, familySlug, years, registrationYears);
		List<YearAgeCount> allCounts = allModelCountsByYearAndAge(years);
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);
		Optional<List<FaultGroup>> faultGroups = faultGroups(makeSlug, familySlug, years, registrationYears, ageBands,
				modelCounts, allCounts);
		String rawMake = spelling.make();
		String family = spelling.family();
		String make = modelFamilies.makeDisplayName(rawMake);
		String model = modelFamilies.displayName(rawMake, family);
		List<Generation> familyGenerations = familyGenerations(spelling);
		OverallComparison overallOrNull = overall.orElse(null);
		List<FaultGroup> faultGroupsOrNull = faultGroups.orElse(null);
		return new ModelFailureRates(make, model, years, ageBands, overallOrNull, faultGroupsOrNull, familyGenerations,
				generation);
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
		List<CodeAgeCount> modelFaultCounts = faultCountsByYearCodeAndAge(makeSlug, familySlug, years,
				registrationYears);
		List<CodeAgeCount> allFaultCounts = allModelFaultCountsByYearCodeAndAge(years);
		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, modelCounts, allCounts,
				modelFaultCounts, allFaultCounts);
		return Optional.of(faultGroups);
	}

	private List<Integer> importedFullYears() {
		int currentYear = Year.now().getValue();
		return jdbcClient.sql("""
				select distinct inspection_year
				from failure_count
				where inspection_year < :currentYear
				order by inspection_year
				""")
			.param("currentYear", currentYear)
			.query(Integer.class)
			.list();
	}

	private Optional<Spelling> mostCommonSpelling(String makeSlug, String familySlug, List<Integer> years) {
		List<Spelling> spellings = spellings(makeSlug, familySlug, years);
		Comparator<Spelling> byVehicles = Comparator.comparingLong(Spelling::vehicles);
		return spellings.stream().max(byVehicles);
	}

	private List<Spelling> spellings(String makeSlug, String familySlug, List<Integer> years) {
		return jdbcClient.sql("""
				select make, family, sum(vehicles) as vehicles
				from failure_count
				where make_slug = :makeSlug and family_slug = :familySlug and inspection_year in (:years)
				group by make, family
				order by make, family
				""")
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("years", years)
			.query(Spelling.class)
			.list();
	}

	private List<YearAgeCount> countsByYearAndAge(String makeSlug, String familySlug, List<Integer> years,
			FirstRegistrationYears registrationYears) {
		return jdbcClient.sql("""
				select inspection_year, vehicle_age, sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where make_slug = :makeSlug and family_slug = :familySlug and inspection_year in (:years)
					and inspection_year - vehicle_age between :firstRegistrationYear and :lastRegistrationYear
				group by inspection_year, vehicle_age
				""")
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("years", years)
			.param("firstRegistrationYear", registrationYears.from())
			.param("lastRegistrationYear", registrationYears.to())
			.query(YearAgeCount.class)
			.list();
	}

	private List<YearAgeCount> allModelCountsByYearAndAge(List<Integer> years) {
		return jdbcClient.sql("""
				select inspection_year, vehicle_age, sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where inspection_year in (:years)
				group by inspection_year, vehicle_age
				""")
			.param("years", years)
			.query(YearAgeCount.class)
			.list();
	}

	private List<CodeAgeCount> faultCountsByYearCodeAndAge(String makeSlug, String familySlug, List<Integer> years,
			FirstRegistrationYears registrationYears) {
		return jdbcClient.sql("""
				select inspection_year, code, vehicle_age, sum(vehicles_with_fault) as vehicles_with_fault
				from fault_count
				where make_slug = :makeSlug and family_slug = :familySlug and inspection_year in (:years)
					and inspection_year - vehicle_age between :firstRegistrationYear and :lastRegistrationYear
				group by inspection_year, code, vehicle_age
				""")
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("years", years)
			.param("firstRegistrationYear", registrationYears.from())
			.param("lastRegistrationYear", registrationYears.to())
			.query(CodeAgeCount.class)
			.list();
	}

	private List<CodeAgeCount> allModelFaultCountsByYearCodeAndAge(List<Integer> years) {
		return jdbcClient.sql("""
				select inspection_year, code, vehicle_age, sum(vehicles_with_fault) as vehicles_with_fault
				from fault_count
				where inspection_year in (:years)
				group by inspection_year, code, vehicle_age
				""")
			.param("years", years)
			.query(CodeAgeCount.class)
			.list();
	}

}
