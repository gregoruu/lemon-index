package ee.lemonindex.statistics;

import java.time.Year;
import java.util.ArrayList;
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

	FailureRates(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<ModelFailureRates> forModel(String makeSlug, String modelSlug) {
		List<Integer> years = lastTwoFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		Optional<Spelling> mostCommonSpelling = mostCommonSpelling(makeSlug, modelSlug, years);
		if (mostCommonSpelling.isEmpty()) {
			return Optional.empty();
		}
		List<YearAgeCount> modelCounts = countsByYearAndAge(makeSlug, modelSlug, years);
		List<YearAgeCount> allCounts = allModelCountsByYearAndAge(years);
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		Optional<OverallComparison> overall = FailureRateCalculator.overall(ageBands);
		Optional<List<FaultGroup>> faultGroups = faultGroups(makeSlug, modelSlug, years, ageBands, modelCounts,
				allCounts);
		Spelling spelling = mostCommonSpelling.get();
		String make = spelling.make();
		String model = spelling.model();
		OverallComparison overallOrNull = overall.orElse(null);
		List<FaultGroup> faultGroupsOrNull = faultGroups.orElse(null);
		ModelFailureRates failureRates = new ModelFailureRates(make, model, years, ageBands, overallOrNull,
				faultGroupsOrNull);
		return Optional.of(failureRates);
	}

	private Optional<List<FaultGroup>> faultGroups(String makeSlug, String modelSlug, List<Integer> years,
			List<AgeBandFailureRate> ageBands, List<YearAgeCount> modelCounts, List<YearAgeCount> allCounts) {
		if (ageBands.isEmpty()) {
			return Optional.empty();
		}
		List<CodeAgeCount> modelFaultCounts = faultCountsByYearCodeAndAge(makeSlug, modelSlug, years);
		List<CodeAgeCount> allFaultCounts = allModelFaultCountsByYearCodeAndAge(years);
		List<FaultGroup> faultGroups = FaultGroupCalculator.faultGroups(ageBands, modelCounts, allCounts,
				modelFaultCounts, allFaultCounts);
		return Optional.of(faultGroups);
	}

	private List<Integer> lastTwoFullYears() {
		List<Integer> importedYears = jdbcClient
			.sql("select distinct inspection_year from failure_count order by inspection_year desc")
			.query(Integer.class)
			.list();
		int currentYear = Year.now().getValue();
		List<Integer> years = new ArrayList<>();
		for (int year : importedYears) {
			if (year < currentYear && years.size() < 2) {
				years.add(year);
			}
		}
		return years.reversed();
	}

	private Optional<Spelling> mostCommonSpelling(String makeSlug, String modelSlug, List<Integer> years) {
		List<Spelling> spellings = spellings(makeSlug, modelSlug, years);
		Comparator<Spelling> byVehicles = Comparator.comparingLong(Spelling::vehicles);
		return spellings.stream().max(byVehicles);
	}

	private List<Spelling> spellings(String makeSlug, String modelSlug, List<Integer> years) {
		return jdbcClient.sql("""
				select make, model, sum(vehicles) as vehicles
				from failure_count
				where make_slug = :makeSlug and model_slug = :modelSlug and inspection_year in (:years)
				group by make, model
				order by make, model
				""")
			.param("makeSlug", makeSlug)
			.param("modelSlug", modelSlug)
			.param("years", years)
			.query(Spelling.class)
			.list();
	}

	private List<YearAgeCount> countsByYearAndAge(String makeSlug, String modelSlug, List<Integer> years) {
		return jdbcClient.sql("""
				select inspection_year, vehicle_age, sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where make_slug = :makeSlug and model_slug = :modelSlug and inspection_year in (:years)
				group by inspection_year, vehicle_age
				""")
			.param("makeSlug", makeSlug)
			.param("modelSlug", modelSlug)
			.param("years", years)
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

	private List<CodeAgeCount> faultCountsByYearCodeAndAge(String makeSlug, String modelSlug, List<Integer> years) {
		return jdbcClient.sql("""
				select inspection_year, code, vehicle_age, sum(vehicles_with_fault) as vehicles_with_fault
				from fault_count
				where make_slug = :makeSlug and model_slug = :modelSlug and inspection_year in (:years)
				group by inspection_year, code, vehicle_age
				""")
			.param("makeSlug", makeSlug)
			.param("modelSlug", modelSlug)
			.param("years", years)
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
