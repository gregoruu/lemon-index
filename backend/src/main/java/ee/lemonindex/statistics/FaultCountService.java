package ee.lemonindex.statistics;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import ee.lemonindex.inspection.InspectionYearImported;
import ee.lemonindex.inspection.PeriodicInspection;
import ee.lemonindex.inspection.PeriodicInspectionService;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

@Service
class FaultCountService {

	private final PeriodicInspectionService periodicInspectionService;

	private final FaultCountRepository faultCountRepository;

	private final ModelFamilies modelFamilies;

	FaultCountService(PeriodicInspectionService periodicInspectionService, FaultCountRepository faultCountRepository,
			ModelFamilies modelFamilies) {
		this.periodicInspectionService = periodicInspectionService;
		this.faultCountRepository = faultCountRepository;
		this.modelFamilies = modelFamilies;
	}

	@EventListener
	void recountYear(InspectionYearImported event) {
		int year = event.year();
		Map<ModelAgeCode, Integer> counts = countYear(year);
		List<FaultCountRow> rows = rows(year, counts);
		faultCountRepository.deleteYear(year);
		faultCountRepository.saveAll(rows);
	}

	private Map<ModelAgeCode, Integer> countYear(int year) {
		FaultCounter counter = new FaultCounter(year);
		try (Stream<PeriodicInspection> inspections = periodicInspectionService.inYear(year)) {
			inspections.forEach(counter::add);
		}
		return counter.countsByModelAgeAndCode();
	}

	private List<FaultCountRow> rows(int year, Map<ModelAgeCode, Integer> counts) {
		List<FaultCountRow> rows = new ArrayList<>();
		for (Map.Entry<ModelAgeCode, Integer> modelAgeCodeCount : counts.entrySet()) {
			ModelAgeCode modelAgeCode = modelAgeCodeCount.getKey();
			int vehiclesWithFault = modelAgeCodeCount.getValue();
			FaultCountRow row = row(year, modelAgeCode, vehiclesWithFault);
			rows.add(row);
		}
		return rows;
	}

	private FaultCountRow row(int year, ModelAgeCode modelAgeCode, int vehiclesWithFault) {
		String make = modelAgeCode.make();
		String model = modelAgeCode.model();
		String family = modelFamilies.familyOf(make, model);
		String canonicalMake = modelFamilies.canonicalMake(make);
		String makeSlug = Slug.of(canonicalMake);
		String familySlug = Slug.of(family);
		return new FaultCountRow(make, model, family, makeSlug, familySlug, year, modelAgeCode.vehicleAge(),
				modelAgeCode.code(), vehiclesWithFault);
	}

}
