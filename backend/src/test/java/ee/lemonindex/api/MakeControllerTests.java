package ee.lemonindex.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.model.AgeBandRate;
import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.MakeModel;
import ee.lemonindex.statistics.model.MakeModels;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.service.ModelListService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(MakeController.class)
class MakeControllerTests {

	@Autowired
	MockMvcTester mvc;

	@MockitoBean
	ModelListService modelListService;

	@Test
	void returnsTheModelsOfAMake() {
		AgeBandRate eightToNine = new AgeBandRate("8-9", 0.15, 0.17);
		List<AgeBandRate> ageBands = List.of(eightToNine);
		OverallComparison overall = new OverallComparison(96, 108.8, 0.88, 0.71, 1.08, Comparison.ABOUT_AVERAGE);
		MakeModel corolla = new MakeModel("Corolla", "corolla", 640, overall, ageBands);
		List<MakeModel> models = List.of(corolla);
		MakeModels toyota = new MakeModels("Toyota", "toyota", models);
		Optional<MakeModels> found = Optional.of(toyota);
		given(modelListService.forMake("toyota")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/makes/toyota").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "Toyota",
				  "makeSlug": "toyota",
				  "models": [
				    {
				      "model": "Corolla",
				      "modelSlug": "corolla",
				      "inspectionResults": 640,
				      "overall": {
				        "failedVehicles": 96,
				        "expectedFailedVehicles": 108.8,
				        "ratio": 0.88,
				        "lower": 0.71,
				        "upper": 1.08,
				        "comparison": "ABOUT_AVERAGE"
				      },
				      "ageBands": [
				        { "ageBand": "8-9", "failureRate": 0.15, "averageFailureRate": 0.17 }
				      ]
				    }
				  ]
				}
				""");
	}

	@Test
	void leavesOutTheOverallComparisonWhenThereIsNone() {
		AgeBandRate fourToFive = new AgeBandRate("4-5", 0, 0);
		List<AgeBandRate> ageBands = List.of(fourToFive);
		MakeModel corolla = new MakeModel("Corolla", "corolla", 100, null, ageBands);
		List<MakeModel> models = List.of(corolla);
		MakeModels toyota = new MakeModels("Toyota", "toyota", models);
		Optional<MakeModels> found = Optional.of(toyota);
		given(modelListService.forMake("toyota")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/makes/toyota").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().doesNotHavePath("$.models[0].overall");
	}

	@Test
	void returnsNotFoundForAMakeWithoutModels() {
		Optional<MakeModels> notFound = Optional.empty();
		given(modelListService.forMake("unknown")).willReturn(notFound);

		MvcTestResult result = mvc.get().uri("/api/makes/unknown").exchange();

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
	}

}
