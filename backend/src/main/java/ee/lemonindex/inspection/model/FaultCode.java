package ee.lemonindex.inspection.model;

import java.util.Optional;

public record FaultCode(String code) {

	public Optional<String> group() {
		String[] numbers = numbers();
		if (numbers.length < 1 || !isNumber(numbers[0])) {
			return Optional.empty();
		}
		String group = numbers[0];
		return Optional.of(group);
	}

	public Optional<String> subgroup() {
		String[] numbers = numbers();
		if (numbers.length < 2 || !isNumber(numbers[0]) || !isNumber(numbers[1])) {
			return Optional.empty();
		}
		String subgroup = numbers[0] + "." + numbers[1];
		return Optional.of(subgroup);
	}

	private String[] numbers() {
		if (code == null) {
			return new String[0];
		}
		return code.split("[.]");
	}

	private static boolean isNumber(String part) {
		return part.matches("[0-9]+");
	}

}
