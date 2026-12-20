package ee.lemonindex.statistics;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record FaultGroup(
		@Schema(requiredMode = REQUIRED) String code,
		@Schema(requiredMode = REQUIRED) long vehiclesWithFault,
		@Schema(requiredMode = REQUIRED) long vehicles,
		@Schema(requiredMode = REQUIRED) double share,
		@Schema(requiredMode = REQUIRED) double averageShare,
		@Schema(requiredMode = REQUIRED) double lower,
		@Schema(requiredMode = REQUIRED) double upper,
		@Schema(requiredMode = REQUIRED) List<FaultSubgroup> subgroups) {
}
