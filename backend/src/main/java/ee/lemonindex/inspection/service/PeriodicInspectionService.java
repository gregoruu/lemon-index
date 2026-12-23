package ee.lemonindex.inspection.service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

import ee.lemonindex.inspection.model.FaultCode;
import ee.lemonindex.inspection.model.FaultCodes;
import ee.lemonindex.inspection.model.FaultToken;
import ee.lemonindex.inspection.model.PeriodicInspection;
import ee.lemonindex.inspection.repository.FaultRepository;
import ee.lemonindex.inspection.repository.InspectionRepository;
import ee.lemonindex.inspection.repository.PeriodicInspectionRow;
import org.springframework.stereotype.Service;

@Service
public class PeriodicInspectionService {

	private final InspectionRepository inspectionRepository;

	private final FaultRepository faultRepository;

	PeriodicInspectionService(InspectionRepository inspectionRepository, FaultRepository faultRepository) {
		this.inspectionRepository = inspectionRepository;
		this.faultRepository = faultRepository;
	}

	public Stream<PeriodicInspection> inYear(int year) {
		FaultCodes faultCodes = faultRepository.faultCodes();
		Stream<PeriodicInspectionRow> rows = inspectionRepository.periodicInspectionsInYear(year);
		return rows.map(row -> periodicInspection(row, faultCodes));
	}

	private PeriodicInspection periodicInspection(PeriodicInspectionRow row, FaultCodes faultCodes) {
		List<FaultCode> majorFaults = majorFaults(row.faults(), faultCodes);
		return new PeriodicInspection(row.vehicleId(), row.make(), row.model(), row.firstRegYear(), row.decision(),
				majorFaults);
	}

	private List<FaultCode> majorFaults(String faults, FaultCodes faultCodes) {
		List<FaultToken> tokens = FaultToken.parseAll(faults);
		List<FaultCode> majorFaults = new ArrayList<>();
		for (FaultToken token : tokens) {
			FaultCode code = faultCodes.codeOf(token.faultId());
			if (token.isMajorOrDangerous()) {
				majorFaults.add(code);
			}
		}
		return majorFaults;
	}

}
