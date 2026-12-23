package ee.lemonindex.statistics.service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import ee.lemonindex.inspection.model.InspectionYearImported;
import ee.lemonindex.inspection.model.PeriodicInspection;
import ee.lemonindex.inspection.service.PeriodicInspectionService;
import ee.lemonindex.statistics.calculation.FailureCount;
import ee.lemonindex.statistics.calculation.FailureCounter;
import ee.lemonindex.statistics.calculation.ModelAge;
import ee.lemonindex.statistics.family.MakeAndName;
import ee.lemonindex.statistics.family.ModelFamilies;
import ee.lemonindex.statistics.family.Slug;
import ee.lemonindex.statistics.repository.FailureCountRepository;
import ee.lemonindex.statistics.repository.FailureCountRow;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

@Service
class FailureCountService {

	private static final Logger log = LoggerFactory.getLogger(FailureCountService.class);

	private final PeriodicInspectionService periodicInspectionService;

	private final FailureCountRepository failureCountRepository;

	private final ModelFamilies modelFamilies;

	FailureCountService(PeriodicInspectionService periodicInspectionService,
			FailureCountRepository failureCountRepository, ModelFamilies modelFamilies) {
		this.periodicInspectionService = periodicInspectionService;
		this.failureCountRepository = failureCountRepository;
		this.modelFamilies = modelFamilies;
	}

	@EventListener
	void recountYear(InspectionYearImported event) {
		int year = event.year();
		Map<ModelAge, FailureCount> counts = countYear(year);
		List<FailureCountRow> rows = rows(year, counts);
		failureCountRepository.deleteYear(year);
		failureCountRepository.saveAll(rows);
		logNamesWithoutFamily(year, counts);
	}

	private Map<ModelAge, FailureCount> countYear(int year) {
		FailureCounter counter = new FailureCounter(year);
		try (Stream<PeriodicInspection> inspections = periodicInspectionService.inYear(year)) {
			inspections.forEach(counter::add);
		}
		return counter.countsByModelAndAge();
	}

	private List<FailureCountRow> rows(int year, Map<ModelAge, FailureCount> counts) {
		List<FailureCountRow> rows = new ArrayList<>();
		for (Map.Entry<ModelAge, FailureCount> modelAgeCount : counts.entrySet()) {
			ModelAge modelAge = modelAgeCount.getKey();
			FailureCount count = modelAgeCount.getValue();
			FailureCountRow row = row(year, modelAge, count);
			rows.add(row);
		}
		return rows;
	}

	private FailureCountRow row(int year, ModelAge modelAge, FailureCount count) {
		String make = modelAge.make();
		String model = modelAge.model();
		String family = modelFamilies.familyOf(make, model);
		String canonicalMake = modelFamilies.canonicalMake(make);
		String makeSlug = Slug.of(canonicalMake);
		String familySlug = Slug.of(family);
		return new FailureCountRow(make, model, family, makeSlug, familySlug, year, modelAge.vehicleAge(),
				count.vehicles(), count.failedVehicles());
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
