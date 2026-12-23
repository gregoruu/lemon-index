package ee.lemonindex.statistics.family;

import com.fasterxml.jackson.annotation.JsonProperty;

record MakeName(String make, @JsonProperty("canonical_make") String canonicalMake,
		@JsonProperty("display_name") String displayName) {
}
