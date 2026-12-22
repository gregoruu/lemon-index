package ee.lemonindex.statistics;

import java.time.Year;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class FailureCountRepository {

	private final JdbcClient jdbcClient;

	FailureCountRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	List<Integer> importedFullYears() {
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

	List<Spelling> spellings(String makeSlug, String familySlug, List<Integer> years) {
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

	List<FamilySpelling> familySpellings(List<Integer> years) {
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

	List<FamilySpelling> familySpellings(String makeSlug, List<Integer> years) {
		return jdbcClient.sql("""
				select make_slug, family_slug, make, family, sum(vehicles) as vehicles
				from failure_count
				where make_slug = :makeSlug and inspection_year in (:years)
				group by make_slug, family_slug, make, family
				order by make_slug, family_slug, make, family
				""")
			.param("makeSlug", makeSlug)
			.param("years", years)
			.query(FamilySpelling.class)
			.list();
	}

	List<YearAgeCount> countsByYearAndAge(String makeSlug, String familySlug, List<Integer> years,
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

	List<FamilyYearAgeCount> countsByFamilyYearAndAge(List<Integer> years) {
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

	List<FamilyYearAgeCount> countsByFamilyYearAndAge(String makeSlug, List<Integer> years) {
		return jdbcClient.sql("""
				select make_slug, family_slug, inspection_year, vehicle_age,
					sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where make_slug = :makeSlug and inspection_year in (:years)
				group by make_slug, family_slug, inspection_year, vehicle_age
				order by make_slug, family_slug
				""")
			.param("makeSlug", makeSlug)
			.param("years", years)
			.query(FamilyYearAgeCount.class)
			.list();
	}

	List<YearAgeCount> allModelCountsByYearAndAge(List<Integer> years) {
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

	void deleteYear(int year) {
		jdbcClient.sql("delete from failure_count where inspection_year = :year")
			.param("year", year)
			.update();
	}

	void saveAll(List<FailureCountRow> rows) {
		if (rows.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into failure_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, vehicles, failed_vehicles)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :vehicles, :failedVehicles)
				""").batch();
		for (FailureCountRow row : rows) {
			batch.entry(entry -> addParameters(entry, row));
		}
		batch.update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, FailureCountRow row) {
		entry.param("make", row.make());
		entry.param("model", row.model());
		entry.param("family", row.family());
		entry.param("makeSlug", row.makeSlug());
		entry.param("familySlug", row.familySlug());
		entry.param("inspectionYear", row.inspectionYear());
		entry.param("vehicleAge", row.vehicleAge());
		entry.param("vehicles", row.vehicles());
		entry.param("failedVehicles", row.failedVehicles());
	}

}
