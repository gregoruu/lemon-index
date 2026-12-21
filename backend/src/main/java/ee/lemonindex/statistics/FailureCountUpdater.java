package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import ee.lemonindex.inspection.InspectionYearImported;
import ee.lemonindex.inspection.PeriodicInspection;
import ee.lemonindex.inspection.PeriodicInspections;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class FailureCountUpdater {

	private static final Logger log = LoggerFactory.getLogger(FailureCountUpdater.class);

	private final PeriodicInspections periodicInspections;

	private final JdbcClient jdbcClient;

	private final ModelFamilies modelFamilies;

	FailureCountUpdater(PeriodicInspections periodicInspections, JdbcClient jdbcClient,
			ModelFamilies modelFamilies) {
		this.periodicInspections = periodicInspections;
		this.jdbcClient = jdbcClient;
		this.modelFamilies = modelFamilies;
	}

	@EventListener
	void recountYear(InspectionYearImported event) {
		int year = event.year();
		Map<ModelAge, FailureCount> counts = countYear(year);
		deleteYear(year);
		insert(year, counts);
		logNamesWithoutFamily(year, counts);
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
				insert into failure_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, vehicles, failed_vehicles)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :vehicles, :failedVehicles)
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
		entry.param("vehicleAge", modelAge.vehicleAge());
		entry.param("vehicles", count.vehicles());
		entry.param("failedVehicles", count.failedVehicles());
	}

	private void logNamesWithoutFamily(int year, Map<ModelAge, FailureCount> counts) {
		Map<MakeAndName, Integer> vehiclesByName = vehiclesOfNamesWithoutFamily(counts);
		List<Map.Entry<MakeAndName, Integer>> largestFirst = new ArrayList<>(vehiclesByName.entrySet());
		Comparator<Integer> largestVehiclesFirst = Comparator.reverseOrder();
		largestFirst.sort(Map.Entry.comparingByValue(largestVehiclesFirst));
		for (Map.Entry<MakeAndName, Integer> nameVehicles : largestFirst) {
			MakeAndName name = nameVehicles.getKey();
			String make = name.make();
			String model = name.name();
			int vehicles = nameVehicles.getValue();
			log.info("No family for {} {} in {}, vehicles: {}", make, model, year, vehicles);
		}
	}

	private Map<MakeAndName, Integer> vehiclesOfNamesWithoutFamily(Map<ModelAge, FailureCount> counts) {
		Map<MakeAndName, Integer> vehiclesByName = new HashMap<>();
		for (Map.Entry<ModelAge, FailureCount> modelAgeCount : counts.entrySet()) {
			ModelAge modelAge = modelAgeCount.getKey();
			String make = modelAge.make();
			String model = modelAge.model();
			if (modelFamilies.lacksFamily(make, model)) {
				MakeAndName name = new MakeAndName(make, model);
				FailureCount count = modelAgeCount.getValue();
				int vehicles = count.vehicles();
				vehiclesByName.merge(name, vehicles, Integer::sum);
			}
		}
		return vehiclesByName;
	}

}
