package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record AgeFailureRate(
		@Schema(requiredMode = REQUIRED) int age,
		@Schema(requiredMode = REQUIRED) long vehicles,
		@Schema(requiredMode = REQUIRED) double failureRate,
		@Schema(requiredMode = REQUIRED) List<AgeFaultShare> faultGroups) {
}
