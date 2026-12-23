package ee.lemonindex.api;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.model.FaultSubgroup;
import ee.lemonindex.statistics.model.ModelFailureRates;
import ee.lemonindex.statistics.model.ModelSummary;
import ee.lemonindex.statistics.service.FailureRateService;
import ee.lemonindex.statistics.service.ModelListService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class ModelController {

	private final FailureRateService failureRateService;

	private final ModelListService modelListService;

	ModelController(FailureRateService failureRateService, ModelListService modelListService) {
		this.failureRateService = failureRateService;
		this.modelListService = modelListService;
	}

	@GetMapping("/api/models")
	@ApiResponse(responseCode = "200", description = "Every model with at least one age band, most inspection results first")
	List<ModelSummary> models() {
		return modelListService.models();
	}

	@GetMapping("/api/models/{makeSlug}/{modelSlug}")
	@ApiResponse(responseCode = "200", description = "Failure rates per age band")
	@ApiResponse(responseCode = "404", description = "No inspections of this model in the pooled years", content = @Content)
	ModelFailureRates model(@PathVariable String makeSlug, @PathVariable String modelSlug) {
		Optional<ModelFailureRates> modelFailureRates = failureRateService.forModel(makeSlug, modelSlug);
		if (modelFailureRates.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		return modelFailureRates.get();
	}

	@GetMapping("/api/models/{makeSlug}/{modelSlug}/{generationSlug}")
	@ApiResponse(responseCode = "200", description = "Failure rates per age band of one generation")
	@ApiResponse(responseCode = "404", description = "No inspections of this model or no such generation", content = @Content)
	ModelFailureRates generation(@PathVariable String makeSlug, @PathVariable String modelSlug,
			@PathVariable String generationSlug) {
		Optional<ModelFailureRates> generationFailureRates = failureRateService.forGeneration(makeSlug, modelSlug,
				generationSlug);
		if (generationFailureRates.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		return generationFailureRates.get();
	}

	@GetMapping("/api/models/{makeSlug}/{modelSlug}/faults/{groupCode:[0-8]}")
	@ApiResponse(responseCode = "200", description = "The most common fault subgroups of one fault group")
	@ApiResponse(responseCode = "404", description = "No inspections of this model in the pooled years", content = @Content)
	List<FaultSubgroup> faultSubgroups(@PathVariable String makeSlug, @PathVariable String modelSlug,
			@PathVariable String groupCode) {
		Optional<List<FaultSubgroup>> subgroups = failureRateService.faultSubgroupsOfModel(makeSlug, modelSlug,
				groupCode);
		if (subgroups.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		return subgroups.get();
	}

	@GetMapping("/api/models/{makeSlug}/{modelSlug}/{generationSlug}/faults/{groupCode:[0-8]}")
	@ApiResponse(responseCode = "200", description = "The most common fault subgroups of one fault group and generation")
	@ApiResponse(responseCode = "404", description = "No inspections of this model or no such generation", content = @Content)
	List<FaultSubgroup> generationFaultSubgroups(@PathVariable String makeSlug, @PathVariable String modelSlug,
			@PathVariable String generationSlug, @PathVariable String groupCode) {
		Optional<List<FaultSubgroup>> subgroups = failureRateService.faultSubgroupsOfGeneration(makeSlug, modelSlug,
				generationSlug, groupCode);
		if (subgroups.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		return subgroups.get();
	}

}
