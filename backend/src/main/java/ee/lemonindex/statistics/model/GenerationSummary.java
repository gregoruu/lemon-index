package ee.lemonindex.statistics.model;

import static io.swagger.v3.oas.annotations.media.Schema.RequiredMode.REQUIRED;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;

public record GenerationSummary(
		@Schema(requiredMode = REQUIRED) String code,
		@Schema(requiredMode = REQUIRED) String slug,
		@Schema(requiredMode = REQUIRED) int fromYear,
		@JsonInclude(JsonInclude.Include.NON_NULL) Integer toYear) {

	public static GenerationSummary of(Generation generation) {
		return new GenerationSummary(generation.code(), generation.slug(), generation.fromYear(), generation.toYear());
	}

}
