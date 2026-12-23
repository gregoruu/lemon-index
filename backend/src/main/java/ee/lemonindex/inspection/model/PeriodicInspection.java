package ee.lemonindex.inspection.model;

import java.util.List;

public record PeriodicInspection(int vehicleId, String make, String model, int firstRegYear, String decision,
		List<FaultCode> majorFaults) {

	public boolean failed() {
		return "KORDUVALE".equals(decision) || "SOITMISEKS_KOLBMATU".equals(decision)
				|| "KATKESTATUD".equals(decision);
	}

}
