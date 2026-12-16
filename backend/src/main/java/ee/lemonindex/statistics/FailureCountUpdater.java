package ee.lemonindex.statistics;

import java.util.Map;
import java.util.stream.Stream;

import ee.lemonindex.inspection.InspectionYearImported;
import ee.lemonindex.inspection.PeriodicInspection;
import ee.lemonindex.inspection.PeriodicInspections;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class FailureCountUpdater {

	private final PeriodicInspections periodicInspections;

	private final JdbcClient jdbcClient;

	FailureCountUpdater(PeriodicInspections periodicInspections, JdbcClient jdbcClient) {
		this.periodicInspections = periodicInspections;
		this.jdbcClient = jdbcClient;
	}

	@EventListener
	void recountYear(InspectionYearImported event) {
		int year = event.year();
		Map<ModelAge, FailureCount> counts = countYear(year);
		deleteYear(year);
		insert(year, counts);
	}

	private Map<ModelAge, FailureCount> countYear(int year) {
		FailureCounter counter = new FailureCounter(year);
		try (Stream<PeriodicInspection> inspections = periodicInspections.inYear(year)) {
			inspections.forEach(counter::add);
		}
		return counter.countsByModelAndAge();
	}

	private void deleteYear(int year) {
		jdbcClient.sql("delete from failure_count where inspection_year = :year")
			.param("year", year)
			.update();
	}

	private void insert(int year, Map<ModelAge, FailureCount> counts) {
		if (counts.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into failure_count (make, model, make_slug, model_slug, inspection_year, vehicle_age,
					vehicles, failed_vehicles)
				values (:make, :model, :makeSlug, :modelSlug, :inspectionYear, :vehicleAge,
					:vehicles, :failedVehicles)
				""").batch();
		for (Map.Entry<ModelAge, FailureCount> modelAgeCount : counts.entrySet()) {
			ModelAge modelAge = modelAgeCount.getKey();
			FailureCount count = modelAgeCount.getValue();
			batch.entry(entry -> addParameters(entry, year, modelAge, count));
		}
		batch.update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, int year, ModelAge modelAge, FailureCount count) {
		String make = modelAge.make();
		String model = modelAge.model();
		String makeSlug = Slug.of(make);
		String modelSlug = Slug.of(model);
		entry.param("make", make);
		entry.param("model", model);
		entry.param("makeSlug", makeSlug);
		entry.param("modelSlug", modelSlug);
		entry.param("inspectionYear", year);
		entry.param("vehicleAge", modelAge.vehicleAge());
		entry.param("vehicles", count.vehicles());
		entry.param("failedVehicles", count.failedVehicles());
	}

}
