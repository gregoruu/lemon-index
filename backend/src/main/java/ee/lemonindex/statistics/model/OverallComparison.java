package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

public record OverallComparison(
		@Schema(requiredMode = REQUIRED) long failedVehicles,
		@Schema(requiredMode = REQUIRED) double expectedFailedVehicles,
		@Schema(requiredMode = REQUIRED) double ratio,
		@Schema(requiredMode = REQUIRED) double lower,
		@Schema(requiredMode = REQUIRED) double upper,
		@Schema(requiredMode = REQUIRED) Comparison comparison) {
}
