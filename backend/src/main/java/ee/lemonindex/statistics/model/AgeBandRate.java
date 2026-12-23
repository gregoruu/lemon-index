package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import io.swagger.v3.oas.annotations.media.Schema;

public record AgeBandRate(
		@Schema(requiredMode = REQUIRED) String ageBand,
		@Schema(requiredMode = REQUIRED) double failureRate,
		@Schema(requiredMode = REQUIRED) double averageFailureRate) {
}
