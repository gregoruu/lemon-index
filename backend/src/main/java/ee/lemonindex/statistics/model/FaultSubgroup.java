package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

public record FaultSubgroup(
		@Schema(requiredMode = REQUIRED) String code,
		@Schema(requiredMode = REQUIRED) long vehiclesWithFault,
		@Schema(requiredMode = REQUIRED) long vehicles,
		@Schema(requiredMode = REQUIRED) double share,
		@Schema(requiredMode = REQUIRED) double averageShare,
		@Schema(requiredMode = REQUIRED) double lower,
		@Schema(requiredMode = REQUIRED) double upper) {
}
