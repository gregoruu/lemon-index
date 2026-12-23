package ee.lemonindex.statistics.family;

import java.text.Normalizer;
import java.util.Locale;

public class Slug {

	public static String of(String name) {
		String withoutAccents = dropAccents(name);
		String lowercase = withoutAccents.toLowerCase(Locale.ROOT);
		String withPlusSpelledOut = lowercase.replace("+", " plus ");
		String hyphenated = withPlusSpelledOut.replaceAll("[^a-z0-9]+", "-");
		return trimHyphens(hyphenated);
	}

	private static String dropAccents(String name) {
		String decomposed = Normalizer.normalize(name, Normalizer.Form.NFD);
		return decomposed.replaceAll("\\p{M}", "");
	}

	private static String trimHyphens(String slug) {
		return slug.replaceAll("^-|-$", "");
	}

}
