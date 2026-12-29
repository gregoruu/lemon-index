package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record AverageCar(
		@Schema(requiredMode = REQUIRED) List<Integer> years,
		@Schema(requiredMode = REQUIRED) List<AgeFailureRate> ages) {
}
