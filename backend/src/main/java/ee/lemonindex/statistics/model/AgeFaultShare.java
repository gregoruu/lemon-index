package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

public record AgeFaultShare(
		@Schema(requiredMode = REQUIRED) String code,
		@Schema(requiredMode = REQUIRED) double share) {
}
