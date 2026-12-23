package ee.lemonindex.statistics.family;

import java.util.Locale;

class DisplayName {

	static String of(String upper) {
		String[] wordsAndSeparators = upper.split("(?<=[ +-])|(?=[ +-])");
		StringBuilder displayName = new StringBuilder();
		for (String part : wordsAndSeparators) {
			String displayPart = displayWord(part);
			displayName.append(displayPart);
		}
		return displayName.toString();
	}

	private static String displayWord(String word) {
		boolean onlyLetters = word.matches("\\p{L}+");
		if (!onlyLetters || word.length() <= 3) {
			return word;
		}
		String firstLetter = word.substring(0, 1);
		String rest = word.substring(1);
		String lowercaseRest = rest.toLowerCase(Locale.ROOT);
		return firstLetter + lowercaseRest;
	}

}
