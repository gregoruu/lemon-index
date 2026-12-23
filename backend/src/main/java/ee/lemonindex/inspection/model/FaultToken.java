package ee.lemonindex.inspection.model;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public record FaultToken(String level, int faultId) {

	private static final Pattern LEVEL_AND_ID = Pattern.compile("(VO|OV|EOV):([0-9]+)");

	public static List<FaultToken> parseAll(String faults) {
		List<FaultToken> tokens = new ArrayList<>();
		if (faults == null) {
			return tokens;
		}
		for (String text : faults.split(";", -1)) {
			FaultToken token = parse(text);
			tokens.add(token);
		}
		return tokens;
	}

	private static FaultToken parse(String text) {
		Matcher levelAndId = LEVEL_AND_ID.matcher(text);
		if (!levelAndId.matches()) {
			throw notAToken(text);
		}
		String level = levelAndId.group(1);
		String id = levelAndId.group(2);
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

	public boolean isMajorOrDangerous() {
		return "OV".equals(level) || "EOV".equals(level);
	}

}
