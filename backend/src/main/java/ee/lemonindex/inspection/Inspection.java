package ee.lemonindex.inspection;

import java.time.Month;
import java.time.YearMonth;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonSetter;
import com.fasterxml.jackson.annotation.Nulls;

@JsonIgnoreProperties(ignoreUnknown = true)
record Inspection(
		@JsonProperty("YV_KUUPAEV") @JsonSetter(nulls = Nulls.FAIL) YearMonth inspectionMonth,
		@JsonProperty("YLEVAATUSLIIK") String inspectionType,
		@JsonProperty("YLEVAATUSOTSUS") String decision,
		@JsonProperty("RIKKED") String faults,
		@JsonProperty("SOIDUK_ID") Integer vehicleId,
		@JsonProperty("ESMANE_REG_AASTA") Integer firstRegYear,
		@JsonProperty("MARK") String make,
		@JsonProperty("MUDEL") String model,
		@JsonProperty("KATEGOORIA") String category,
		@JsonProperty("KERETYYP") String bodyType) {

	int year() {
		return inspectionMonth.getYear();
	}

	boolean isInDecember() {
		return inspectionMonth.getMonth() == Month.DECEMBER;
	}

	boolean isPassengerCar() {
		return "M1".equals(category) || "M1G".equals(category);
	}

}
