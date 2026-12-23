package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

public record MakeModels(
		@Schema(requiredMode = REQUIRED) String make,
		@Schema(requiredMode = REQUIRED) String makeSlug,
		@Schema(requiredMode = REQUIRED) List<MakeModel> models) {
}
