package ee.lemonindex.statistics;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record ModelFailureRates(
		@Schema(requiredMode = REQUIRED) String make,
		@Schema(requiredMode = REQUIRED) String model,
		@Schema(requiredMode = REQUIRED) List<Integer> years,
		@Schema(requiredMode = REQUIRED) List<AgeBandFailureRate> ageBands) {
}
