package ee.lemonindex.api;

import ee.lemonindex.statistics.model.AverageCar;
import ee.lemonindex.statistics.service.AverageCarService;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class AverageCarController {

	private final AverageCarService averageCarService;

	AverageCarController(AverageCarService averageCarService) {
		this.averageCarService = averageCarService;
	}

	@GetMapping("/api/average-car")
	@ApiResponse(responseCode = "200", description = "Failure rate of all cars by age, ages with at least 100 inspection results")
	AverageCar averageCar() {
		return averageCarService.averageCar();
	}

}
