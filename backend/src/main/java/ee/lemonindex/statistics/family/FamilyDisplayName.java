package ee.lemonindex.statistics.family;

import com.fasterxml.jackson.annotation.JsonProperty;

record FamilyDisplayName(String make, String family, @JsonProperty("display_name") String displayName) {
}
