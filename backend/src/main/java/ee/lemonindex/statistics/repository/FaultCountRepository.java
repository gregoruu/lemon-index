package ee.lemonindex.statistics.repository;

import java.util.List;

import ee.lemonindex.statistics.model.CodeAgeCount;
import ee.lemonindex.statistics.model.FirstRegistrationYears;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class FaultCountRepository {

	private final JdbcClient jdbcClient;

	FaultCountRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public List<CodeAgeCount> countsByYearCodeAndAge(String makeSlug, String familySlug, List<Integer> years,
			FirstRegistrationYears registrationYears, String codePattern) {
		return jdbcClient.sql("""
				select inspection_year, code, vehicle_age, sum(vehicles_with_fault) as vehicles_with_fault
				from fault_count
				where make_slug = :makeSlug and family_slug = :familySlug and inspection_year in (:years)
					and inspection_year - vehicle_age between :firstRegistrationYear and :lastRegistrationYear
					and code like :codePattern
				group by inspection_year, code, vehicle_age
				""")
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("years", years)
			.param("firstRegistrationYear", registrationYears.from())
			.param("lastRegistrationYear", registrationYears.to())
			.param("codePattern", codePattern)
			.query(CodeAgeCount.class)
			.list();
	}

	public List<CodeAgeCount> allModelCountsByYearCodeAndAge(List<Integer> years, String codePattern) {
		return jdbcClient.sql("""
				select inspection_year, code, vehicle_age, vehicles_with_fault
				from fault_count_total
				where inspection_year in (:years) and code like :codePattern
				""")
			.param("years", years)
			.param("codePattern", codePattern)
			.query(CodeAgeCount.class)
			.list();
	}

	public void deleteYear(int year) {
		jdbcClient.sql("delete from fault_count where inspection_year = :year")
			.param("year", year)
			.update();
		jdbcClient.sql("delete from fault_count_total where inspection_year = :year")
			.param("year", year)
			.update();
	}

	public void saveAll(List<FaultCountRow> rows) {
		if (rows.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into fault_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, code, vehicles_with_fault)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :code, :vehiclesWithFault)
				""").batch();
		for (FaultCountRow row : rows) {
			batch.entry(entry -> addParameters(entry, row));
		}
		batch.update();
	}

	public void saveTotals(int year) {
		jdbcClient.sql("""
				insert into fault_count_total (inspection_year, code, vehicle_age, vehicles_with_fault)
				select inspection_year, code, vehicle_age, sum(vehicles_with_fault)
				from fault_count
				where inspection_year = :year
				group by inspection_year, code, vehicle_age
				""")
			.param("year", year)
			.update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, FaultCountRow row) {
		entry.param("make", row.make());
		entry.param("model", row.model());
		entry.param("family", row.family());
		entry.param("makeSlug", row.makeSlug());
		entry.param("familySlug", row.familySlug());
		entry.param("inspectionYear", row.inspectionYear());
		entry.param("vehicleAge", row.vehicleAge());
		entry.param("code", row.code());
		entry.param("vehiclesWithFault", row.vehiclesWithFault());
	}

}
