package ee.lemonindex.inspection;

import java.util.ArrayList;
import java.util.List;

record FaultToken(String level, int faultId) {

	static List<FaultToken> parseAll(String faults) {
		List<FaultToken> tokens = new ArrayList<>();
		if (faults == null) {
			return tokens;
		}
		for (String text : faults.split(";")) {
			FaultToken token = parse(text);
			tokens.add(token);
		}
		return tokens;
	}

	private static FaultToken parse(String text) {
		String[] levelAndId = text.split(":");
		if (levelAndId.length != 2) {
			throw notAToken(text);
		}
		String level = levelAndId[0];
		String id = levelAndId[1];
		try {
			int faultId = Integer.parseInt(id);
			return new FaultToken(level, faultId);
		}
		catch (NumberFormatException ex) {
			throw notAToken(text);
		}
	}

	private static IllegalStateException notAToken(String text) {
		return new IllegalStateException("Fault \"" + text + "\" is not in the form LEVEL:ID");
	}

	boolean isMajorOrDangerous() {
		return "OV".equals(level) || "EOV".equals(level);
	}

}
