package ee.lemonindex.inspection;

public record PeriodicInspection(int vehicleId, String make, String model, int firstRegYear, String decision) {

	public boolean failed() {
		return "KORDUVALE".equals(decision) || "SOITMISEKS_KOLBMATU".equals(decision)
				|| "KATKESTATUD".equals(decision);
	}

}
