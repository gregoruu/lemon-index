package ee.lemonindex.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import java.util.List;

import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AgeFaultShare;
import ee.lemonindex.statistics.model.AverageCar;
import ee.lemonindex.statistics.service.AverageCarService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(AverageCarController.class)
class AverageCarControllerTests {

	@Autowired
	MockMvcTester mvc;

	@MockitoBean
	AverageCarService averageCarService;

	@Test
	void returnsTheFailureRateOfEachAge() {
		AgeFaultShare brakes = new AgeFaultShare("1", 0.05);
		AgeFailureRate eight = new AgeFailureRate(8, 400, 0.1, List.of(brakes));
		AverageCar averageCar = new AverageCar(List.of(2024, 2025), List.of(eight));
		given(averageCarService.averageCar()).willReturn(averageCar);

		MvcTestResult result = mvc.get().uri("/api/average-car").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "years": [2024, 2025],
				  "ages": [{ "age": 8, "vehicles": 400, "failureRate": 0.1, "faultGroups": [{ "code": "1", "share": 0.05 }] }]
				}
				""");
	}

}
