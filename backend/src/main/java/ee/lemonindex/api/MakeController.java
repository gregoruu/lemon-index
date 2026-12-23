package ee.lemonindex.api;

import java.util.Optional;

import ee.lemonindex.statistics.model.MakeModels;
import ee.lemonindex.statistics.service.ModelListService;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
class MakeController {

	private final ModelListService modelListService;

	MakeController(ModelListService modelListService) {
		this.modelListService = modelListService;
	}

	@GetMapping("/api/makes/{makeSlug}")
	@ApiResponse(responseCode = "200", description = "Every model of the make with at least one age band, lowest ratio to the average car first")
	@ApiResponse(responseCode = "404", description = "No model of this make has an age band", content = @Content)
	MakeModels make(@PathVariable String makeSlug) {
		Optional<MakeModels> makeModels = modelListService.forMake(makeSlug);
		if (makeModels.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND);
		}
		return makeModels.get();
	}

}
