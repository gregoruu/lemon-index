package ee.lemonindex.inspection.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;

import ee.lemonindex.inspection.model.Inspection;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class InspectionRepository {

	private final JdbcClient jdbcClient;

	InspectionRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public Stream<PeriodicInspectionRow> periodicInspectionsInYear(int year) {
		return jdbcClient.sql("""
				select vehicle_id, make, model, first_reg_year, decision, faults
				from inspection
				where inspection_type = 'KORRALINE'
				  and inspection_month >= make_date(:year, 1, 1)
				  and inspection_month < make_date(:year + 1, 1, 1)
				  and vehicle_id is not null
				  and make is not null
				  and model is not null
				  and first_reg_year is not null
				  and decision is not null
				""")
			.param("year", year)
			.withFetchSize(1000)
			.query(PeriodicInspectionRow.class)
			.stream();
	}

	public List<Integer> importedYears() {
		return jdbcClient.sql("""
				select distinct extract(year from inspection_month)::int as year
				from inspection
				order by year
				""").query(Integer.class).list();
	}

	public void lockAgainstOtherImports() {
		jdbcClient.sql("lock table inspection in exclusive mode").update();
	}

	public void deleteYear(int year) {
		jdbcClient.sql("""
				delete from inspection
				where inspection_month >= make_date(:year, 1, 1)
				  and inspection_month < make_date(:year + 1, 1, 1)
				""")
			.param("year", year)
			.update();
	}

	public void saveAll(List<Inspection> inspections) {
		if (inspections.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into inspection (inspection_month, inspection_type, decision, faults, vehicle_id,
				                        first_reg_year, make, model, category, body_type)
				values (:inspectionMonth, :inspectionType, :decision, :faults, :vehicleId,
				        :firstRegYear, :make, :model, :category, :bodyType)
				""").batch();
		for (Inspection inspection : inspections) {
			batch.entry(entry -> addParameters(entry, inspection));
		}
		batch.update();
	}

	public void updateTableStatistics() {
		jdbcClient.sql("analyze inspection").update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, Inspection inspection) {
		LocalDate firstDayOfMonth = inspection.inspectionMonth().atDay(1);
		entry.param("inspectionMonth", firstDayOfMonth);
		entry.param("inspectionType", inspection.inspectionType());
		entry.param("decision", inspection.decision());
		entry.param("faults", inspection.faults());
		entry.param("vehicleId", inspection.vehicleId());
		entry.param("firstRegYear", inspection.firstRegYear());
		entry.param("make", inspection.make());
		entry.param("model", inspection.model());
		entry.param("category", inspection.category());
		entry.param("bodyType", inspection.bodyType());
	}

}
