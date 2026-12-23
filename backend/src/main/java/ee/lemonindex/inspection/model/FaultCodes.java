package ee.lemonindex.inspection.model;

import java.util.Map;

public class FaultCodes {

	private final Map<Integer, String> codesById;

	public FaultCodes(Map<Integer, String> codesById) {
		this.codesById = codesById;
	}

	public FaultCode codeOf(int faultId) {
		if (!codesById.containsKey(faultId)) {
			throw new IllegalStateException("Fault id " + faultId
					+ " is not in the fault list. Import the fault file before the yearly files.");
		}
		String code = codesById.get(faultId);
		return new FaultCode(code);
	}

}
