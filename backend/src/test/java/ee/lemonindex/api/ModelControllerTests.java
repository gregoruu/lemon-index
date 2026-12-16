package ee.lemonindex.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.AgeBandFailureRate;
import ee.lemonindex.statistics.Comparison;
import ee.lemonindex.statistics.FailureRates;
import ee.lemonindex.statistics.ModelFailureRates;
import ee.lemonindex.statistics.OverallComparison;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest
class ModelControllerTests {

	@Autowired
	MockMvcTester mvc;

	@MockitoBean
	FailureRates failureRates;

	@Test
	void returnsTheFailureRatesOfAModel() {
		AgeBandFailureRate eightToNine = new AgeBandFailureRate("8-9", 640, 96, 0.15, 0.12, 0.18, 0.17,
				Comparison.ABOUT_AVERAGE);
		List<AgeBandFailureRate> ageBands = List.of(eightToNine);
		List<Integer> years = List.of(2024, 2025);
		OverallComparison overall = new OverallComparison(96, 108.8, 0.88, 0.71, 1.08, Comparison.ABOUT_AVERAGE);
		ModelFailureRates corolla = new ModelFailureRates("TOYOTA", "COROLLA", years, ageBands, overall);
		Optional<ModelFailureRates> found = Optional.of(corolla);
		given(failureRates.forModel("toyota", "corolla")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/models/toyota/corolla").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "TOYOTA",
				  "model": "COROLLA",
				  "years": [2024, 2025],
				  "ageBands": [
				    {
				      "ageBand": "8-9",
				      "vehicles": 640,
				      "failedVehicles": 96,
				      "failureRate": 0.15,
				      "lower": 0.12,
				      "upper": 0.18,
				      "averageFailureRate": 0.17,
				      "comparison": "ABOUT_AVERAGE"
				    }
				  ],
				  "overall": {
				    "failedVehicles": 96,
				    "expectedFailedVehicles": 108.8,
				    "ratio": 0.88,
				    "lower": 0.71,
				    "upper": 1.08,
				    "comparison": "ABOUT_AVERAGE"
				  }
				}
				""");
	}

	@Test
	void leavesOutTheOverallComparisonWhenNoAgeBandIsShown() {
		List<AgeBandFailureRate> noAgeBands = List.of();
		List<Integer> years = List.of(2025);
		ModelFailureRates saab = new ModelFailureRates("SAAB", "9-5", years, noAgeBands, null);
		Optional<ModelFailureRates> found = Optional.of(saab);
		given(failureRates.forModel("saab", "9-5")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/models/saab/9-5").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "SAAB",
				  "model": "9-5",
				  "years": [2025],
				  "ageBands": []
				}
				""");
	}

	@Test
	void returnsNotFoundForAnUnknownModel() {
		Optional<ModelFailureRates> notFound = Optional.empty();
		given(failureRates.forModel("toyota", "unknown")).willReturn(notFound);

		MvcTestResult result = mvc.get().uri("/api/models/toyota/unknown").exchange();

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
	}

}
