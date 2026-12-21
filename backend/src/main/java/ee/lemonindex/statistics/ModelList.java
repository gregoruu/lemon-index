package ee.lemonindex.statistics;

import java.time.Year;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ModelList {

	private final JdbcClient jdbcClient;

	private final ModelFamilies modelFamilies;

	ModelList(JdbcClient jdbcClient, ModelFamilies modelFamilies) {
		this.jdbcClient = jdbcClient;
		this.modelFamilies = modelFamilies;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public List<ModelSummary> models() {
		List<Integer> years = importedFullYears();
		if (years.isEmpty()) {
			return List.of();
		}
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = countsByFamily(years);
		Map<FamilyKey, FamilySpelling> spellings = mostCommonSpellings(years);
		List<YearAgeCount> allCounts = allModelCountsByYearAndAge(years);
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
		List<AgeBandRate> rates = ageBands.stream().map(ModelList::rate).toList();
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
		List<FamilyYearAgeCount> counts = countsByFamilyYearAndAge(years);
		Map<FamilyKey, List<YearAgeCount>> countsByFamily = new LinkedHashMap<>();
		for (FamilyYearAgeCount count : counts) {
			List<YearAgeCount> familyCounts = countsByFamily.computeIfAbsent(count.family(), family -> new ArrayList<>());
			familyCounts.add(count.yearAgeCount());
		}
		return countsByFamily;
	}

	private Map<FamilyKey, FamilySpelling> mostCommonSpellings(List<Integer> years) {
		List<FamilySpelling> spellings = spellings(years);
		Map<FamilyKey, FamilySpelling> mostCommon = new LinkedHashMap<>();
		for (FamilySpelling spelling : spellings) {
			FamilySpelling current = mostCommon.get(spelling.key());
			if (current == null || spelling.vehicles() > current.vehicles()) {
				mostCommon.put(spelling.key(), spelling);
			}
		}
		return mostCommon;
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

	private List<FamilyYearAgeCount> countsByFamilyYearAndAge(List<Integer> years) {
		return jdbcClient.sql("""
				select make_slug, family_slug, inspection_year, vehicle_age,
					sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where inspection_year in (:years)
				group by make_slug, family_slug, inspection_year, vehicle_age
				order by make_slug, family_slug
				""")
			.param("years", years)
			.query(FamilyYearAgeCount.class)
			.list();
	}

	private List<FamilySpelling> spellings(List<Integer> years) {
		return jdbcClient.sql("""
				select make_slug, family_slug, make, family, sum(vehicles) as vehicles
				from failure_count
				where inspection_year in (:years)
				group by make_slug, family_slug, make, family
				order by make_slug, family_slug, make, family
				""")
			.param("years", years)
			.query(FamilySpelling.class)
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

}
