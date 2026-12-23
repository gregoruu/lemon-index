package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record ModelSummary(
		@Schema(requiredMode = REQUIRED) String make,
		@Schema(requiredMode = REQUIRED) String model,
		@Schema(requiredMode = REQUIRED) String makeSlug,
		@Schema(requiredMode = REQUIRED) String modelSlug,
		@Schema(requiredMode = REQUIRED) long inspectionResults,
		@Schema(requiredMode = REQUIRED) List<AgeBandRate> ageBands,
		@Schema(requiredMode = REQUIRED) List<GenerationSummary> generations) {
}
