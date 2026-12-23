package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

public record AgeBandFailureRate(
		@Schema(requiredMode = REQUIRED) String ageBand,
		@Schema(requiredMode = REQUIRED) long vehicles,
		@Schema(requiredMode = REQUIRED) long failedVehicles,
		@Schema(requiredMode = REQUIRED) double failureRate,
		@Schema(requiredMode = REQUIRED) double lower,
		@Schema(requiredMode = REQUIRED) double upper,
		@Schema(requiredMode = REQUIRED) double averageFailureRate,
		@Schema(requiredMode = REQUIRED) Comparison comparison) {
}
