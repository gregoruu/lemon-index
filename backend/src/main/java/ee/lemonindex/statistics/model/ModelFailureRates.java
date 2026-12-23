package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

public record ModelFailureRates(
		@Schema(requiredMode = REQUIRED) String make,
		@Schema(requiredMode = REQUIRED) String model,
		@Schema(requiredMode = REQUIRED) List<Integer> years,
		@Schema(requiredMode = REQUIRED) List<AgeBandFailureRate> ageBands,
		@Schema(requiredMode = REQUIRED) List<RegistrationYearFailureRate> registrationYears,
		@JsonInclude(JsonInclude.Include.NON_NULL) RegistrationYearFailureRate registrationYearTotal,
		@JsonInclude(JsonInclude.Include.NON_NULL) OverallComparison overall,
		@JsonInclude(JsonInclude.Include.NON_NULL) List<FaultGroup> faultGroups,
		@Schema(requiredMode = REQUIRED) List<Generation> generations,
		@JsonInclude(JsonInclude.Include.NON_NULL) Generation generation) {
}
