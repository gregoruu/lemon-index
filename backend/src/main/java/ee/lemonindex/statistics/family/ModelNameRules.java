package ee.lemonindex.statistics.family;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

class ModelNameRules {

	static String familyOf(String make, String model) {
		String family = applyRules(make, model);
		if (family.isEmpty()) {
			return model;
		}
		return family;
	}

	static boolean dropsEveryWord(String make, String model) {
		String family = applyRules(make, model);
		return family.isEmpty();
	}

	private static String applyRules(String make, String model) {
		return switch (make) {
			case "BMW" -> bmw(model).orElseGet(() -> general(model));
			case "MERCEDES-BENZ" -> mercedes(model).orElseGet(() -> general(model));
			case "LEXUS" -> lexus(model).orElseGet(() -> general(model));
			case "HYUNDAI" -> hyundai(model);
			case "MINI" -> mini(model);
			default -> general(model);
		};
	}

	private static Optional<String> bmw(String model) {
		Matcher series = Pattern.compile("^(\\d)\\d{2}").matcher(model);
		if (series.find()) {
			String seriesNumber = series.group(1);
			return Optional.of(seriesNumber + " SERIES");
		}
		Matcher named = Pattern.compile("^(X\\d|Z\\d|M\\d|I\\d)\\b").matcher(model);
		if (named.find()) {
			return Optional.of(named.group(1));
		}
		return Optional.empty();
	}

	private static Optional<String> mercedes(String model) {
		for (String mercedesClass : mercedesClasses()) {
			Pattern classPrefix = Pattern.compile("(?U)^" + mercedesClass + "(\\s|-|\\d|$)");
			if (classPrefix.matcher(model).find()) {
				return Optional.of(mercedesClass + "-CLASS");
			}
		}
		return Optional.empty();
	}

	private static Optional<String> lexus(String model) {
		Matcher series = Pattern.compile("(?U)^([A-Z]{2,3})\\s?\\d{3}").matcher(model);
		if (series.find()) {
			return Optional.of(series.group(1));
		}
		return Optional.empty();
	}

	private static String hyundai(String model) {
		String joined = model.replaceFirst("^I (\\d\\d)", "I$1");
		return general(joined);
	}

	private static String mini(String model) {
		String[] words = wordsOf(model);
		List<String> wordList = List.of(words);
		for (String miniModel : namedMiniModels()) {
			if (wordList.contains(miniModel)) {
				return miniModel;
			}
		}
		return "COOPER";
	}

	private static String[] wordsOf(String model) {
		return model.split("(?U)\\s+");
	}

	private static String general(String model) {
		String withoutBrackets = model.replace("(", " ").replace(")", " ");
		String[] words = wordsOf(withoutBrackets);
		List<String> kept = new ArrayList<>();
		for (String word : words) {
			if (isKept(word)) {
				kept.add(word);
			}
		}
		return String.join(" ", kept);
	}

	private static boolean isKept(String word) {
		boolean isEngineSize = word.matches("\\d\\.\\d[A-Z]*");
		return !word.isEmpty() && !droppedWords().contains(word) && !isEngineSize;
	}

	private static Set<String> droppedWords() {
		return Set.of("D", "TD", "TDI", "CDI", "TDCI", "HDI", "DCI", "CRDI", "D4D", "D-4D", "VVT-I", "TSI", "TFSI",
				"FSI", "16V", "GDI", "JTD", "JTDM", "MULTIJET", "BLUEHDI", "BLUEMOTION", "ECOBOOST", "ECOFLEX",
				"CDTI", "4X4", "AWD", "4WD", "XDRIVE", "4MATIC", "QUATTRO", "4MOTION", "BLUETEC", "KOMPRESSOR",
				"SDRIVE", "VARIANT", "AVANT", "LIMOUSINE", "SEDAN", "HATCHBACK", "KOMBI", "TOURING", "ESTATE",
				"WAGON", "SW", "CABRIO", "CABRIOLET", "COUPE", "COUPÉ", "SPORTBACK", "SPORTWAGON", "SPORTWAGEN",
				"LIFTBACK", "HB", "HYBRID", "PLUG-IN", "AUTOMATIC", "AUT", "AUTOMAAT", "T");
	}

	private static List<String> namedMiniModels() {
		return List.of("COUNTRYMAN", "CLUBMAN", "PACEMAN");
	}

	private static List<String> mercedesClasses() {
		return List.of("CLA", "CLS", "CLK", "CLC", "CL", "SLK", "SLC", "SL", "GLA", "GLB", "GLC", "GLE", "GLK", "GLS",
				"GL", "ML", "A", "B", "C", "E", "S", "G", "R", "V", "X");
	}

}
