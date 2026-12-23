package ee.lemonindex.inspection.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;

@JsonIgnoreProperties(ignoreUnknown = true)
public record Fault(
		@JsonProperty("ID") @JsonSetter(nulls = Nulls.FAIL) Integer id,
		@JsonProperty("VANEM_ID") String parentId,
		@JsonProperty("TYYP") @JsonSetter(nulls = Nulls.FAIL) String type,
		@JsonProperty("KOOD") String code,
		@JsonProperty("NIMETUS") @JsonSetter(nulls = Nulls.FAIL) String name) {
}
