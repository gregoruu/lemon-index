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
class FaultCountUpdater {

	private final PeriodicInspections periodicInspections;

	private final JdbcClient jdbcClient;

	private final ModelFamilies modelFamilies;

	FaultCountUpdater(PeriodicInspections periodicInspections, JdbcClient jdbcClient,
			ModelFamilies modelFamilies) {
		this.periodicInspections = periodicInspections;
		this.jdbcClient = jdbcClient;
		this.modelFamilies = modelFamilies;
	}

	@EventListener
	void recountYear(InspectionYearImported event) {
		int year = event.year();
		Map<ModelAgeCode, Integer> counts = countYear(year);
		deleteYear(year);
		insert(year, counts);
	}

	private Map<ModelAgeCode, Integer> countYear(int year) {
		FaultCounter counter = new FaultCounter(year);
		try (Stream<PeriodicInspection> inspections = periodicInspections.inYear(year)) {
			inspections.forEach(counter::add);
		}
		return counter.countsByModelAgeAndCode();
	}

	private void deleteYear(int year) {
		jdbcClient.sql("delete from fault_count where inspection_year = :year")
			.param("year", year)
			.update();
	}

	private void insert(int year, Map<ModelAgeCode, Integer> counts) {
		if (counts.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into fault_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, code, vehicles_with_fault)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :code, :vehiclesWithFault)
				""").batch();
		for (Map.Entry<ModelAgeCode, Integer> modelAgeCodeCount : counts.entrySet()) {
			ModelAgeCode modelAgeCode = modelAgeCodeCount.getKey();
			int vehiclesWithFault = modelAgeCodeCount.getValue();
			batch.entry(entry -> addParameters(entry, year, modelAgeCode, vehiclesWithFault));
		}
		batch.update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, int year, ModelAgeCode modelAgeCode,
			int vehiclesWithFault) {
		String make = modelAgeCode.make();
		String model = modelAgeCode.model();
		String family = modelFamilies.familyOf(make, model);
		String canonicalMake = modelFamilies.canonicalMake(make);
		String makeSlug = Slug.of(canonicalMake);
		String familySlug = Slug.of(family);
		entry.param("make", make);
		entry.param("model", model);
		entry.param("family", family);
		entry.param("makeSlug", makeSlug);
		entry.param("familySlug", familySlug);
		entry.param("inspectionYear", year);
		entry.param("vehicleAge", modelAgeCode.vehicleAge());
		entry.param("code", modelAgeCode.code());
		entry.param("vehiclesWithFault", vehiclesWithFault);
	}

}
