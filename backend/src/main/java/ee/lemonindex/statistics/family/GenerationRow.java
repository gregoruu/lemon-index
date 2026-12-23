package ee.lemonindex.statistics.family;

import com.fasterxml.jackson.annotation.JsonProperty;

record GenerationRow(String make, String family, String code, @JsonProperty("start_year") int startYear,
		String source) {
}
