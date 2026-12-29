package ee.lemonindex.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

import java.util.List;
import java.util.Optional;

import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.AgeBandRate;
import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.FaultGroup;
import ee.lemonindex.statistics.model.FaultSubgroup;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.GenerationSummary;
import ee.lemonindex.statistics.model.ModelFailureRates;
import ee.lemonindex.statistics.model.ModelSummary;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.RegistrationYearFailureRate;
import ee.lemonindex.statistics.service.FailureRateService;
import ee.lemonindex.statistics.service.ModelListService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@WebMvcTest(ModelController.class)
class ModelControllerTests {

	@Autowired
	MockMvcTester mvc;

	@MockitoBean
	FailureRateService failureRateService;

	@MockitoBean
	ModelListService modelListService;

	@Test
	void returnsTheModelList() {
		AgeBandRate eightToNine = new AgeBandRate("8-9", 0.15, 0.17);
		List<AgeBandRate> ageBands = List.of(eightToNine);
		GenerationSummary e170 = new GenerationSummary("E170", "e170", 2013, 2018);
		GenerationSummary e210 = new GenerationSummary("E210", "e210", 2019, null);
		List<GenerationSummary> generations = List.of(e170, e210);
		ModelSummary corolla = new ModelSummary("Toyota", "Corolla", "toyota", "corolla", 640, ageBands, generations);
		List<ModelSummary> models = List.of(corolla);
		given(modelListService.models()).willReturn(models);

		MvcTestResult result = mvc.get().uri("/api/models").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				[
				  {
				    "make": "Toyota",
				    "model": "Corolla",
				    "makeSlug": "toyota",
				    "modelSlug": "corolla",
				    "inspectionResults": 640,
				    "ageBands": [
				      { "ageBand": "8-9", "failureRate": 0.15, "averageFailureRate": 0.17 }
				    ],
				    "generations": [
				      { "code": "E170", "slug": "e170", "fromYear": 2013, "toYear": 2018 },
				      { "code": "E210", "slug": "e210", "fromYear": 2019 }
				    ]
				  }
				]
				""");
	}

	@Test
	void returnsTheFailureRatesOfAModel() {
		AgeBandFailureRate eightToNine = new AgeBandFailureRate("8-9", 640, 96, 0.15, 0.12, 0.18, 0.17,
				Comparison.ABOUT_AVERAGE);
		List<AgeBandFailureRate> ageBands = List.of(eightToNine);
		List<Integer> years = List.of(2024, 2025);
		RegistrationYearFailureRate twentySixteen = new RegistrationYearFailureRate(2016, 2016, 640, 96, 0.15, 0.12,
				0.18, 0.17, Comparison.ABOUT_AVERAGE);
		List<RegistrationYearFailureRate> registrationYears = List.of(twentySixteen);
		RegistrationYearFailureRate total = new RegistrationYearFailureRate(2016, 2017, 700, 105, 0.15, 0.13, 0.17,
				0.18, Comparison.BETTER);
		OverallComparison overall = new OverallComparison(96, 108.8, 0.88, 0.71, 1.08, Comparison.ABOUT_AVERAGE);
		FaultGroup brakes = new FaultGroup("1", 45, 640, 0.07, 0.058, 0.051, 0.094);
		List<FaultGroup> faultGroups = List.of(brakes);
		Generation e210 = new Generation("E210", "e210", 2019, null,
				"https://en.wikipedia.org/wiki/Toyota_Corolla_(E210)");
		List<Generation> generations = List.of(e210);
		ModelFailureRates corolla = new ModelFailureRates("Toyota", "Corolla", years, ageBands,
				registrationYears, total, overall, faultGroups, generations, null);
		Optional<ModelFailureRates> found = Optional.of(corolla);
		given(failureRateService.forModel("toyota", "corolla")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/models/toyota/corolla").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "Toyota",
				  "model": "Corolla",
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
				  "registrationYears": [
				    {
				      "fromYear": 2016,
				      "toYear": 2016,
				      "vehicles": 640,
				      "failedVehicles": 96,
				      "failureRate": 0.15,
				      "lower": 0.12,
				      "upper": 0.18,
				      "averageFailureRate": 0.17,
				      "comparison": "ABOUT_AVERAGE"
				    }
				  ],
				  "registrationYearTotal": {
				    "fromYear": 2016,
				    "toYear": 2017,
				    "vehicles": 700,
				    "failedVehicles": 105,
				    "failureRate": 0.15,
				    "lower": 0.13,
				    "upper": 0.17,
				    "averageFailureRate": 0.18,
				    "comparison": "BETTER"
				  },
				  "overall": {
				    "failedVehicles": 96,
				    "expectedFailedVehicles": 108.8,
				    "ratio": 0.88,
				    "lower": 0.71,
				    "upper": 1.08,
				    "comparison": "ABOUT_AVERAGE"
				  },
				  "faultGroups": [
				    {
				      "code": "1",
				      "vehiclesWithFault": 45,
				      "vehicles": 640,
				      "share": 0.07,
				      "averageShare": 0.058,
				      "lower": 0.051,
				      "upper": 0.094
				    }
				  ],
				  "generations": [
				    {
				      "code": "E210",
				      "slug": "e210",
				      "fromYear": 2019,
				      "source": "https://en.wikipedia.org/wiki/Toyota_Corolla_(E210)"
				    }
				  ]
				}
				""");
	}

	@Test
	void leavesOutTheOverallComparisonAndFaultGroupsWhenNoAgeBandIsShown() {
		List<AgeBandFailureRate> noAgeBands = List.of();
		List<RegistrationYearFailureRate> noRegistrationYears = List.of();
		List<Integer> years = List.of(2025);
		List<Generation> noGenerations = List.of();
		ModelFailureRates saab = new ModelFailureRates("Saab", "9-5", years, noAgeBands,
				noRegistrationYears, null, null, null, noGenerations, null);
		Optional<ModelFailureRates> found = Optional.of(saab);
		given(failureRateService.forModel("saab", "9-5")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/models/saab/9-5").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "Saab",
				  "model": "9-5",
				  "years": [2025],
				  "ageBands": [],
				  "registrationYears": [],
				  "generations": []
				}
				""");
	}

	@Test
	void returnsNotFoundForAnUnknownModel() {
		Optional<ModelFailureRates> notFound = Optional.empty();
		given(failureRateService.forModel("toyota", "unknown")).willReturn(notFound);

		MvcTestResult result = mvc.get().uri("/api/models/toyota/unknown").exchange();

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
	}

	@Test
	void returnsTheFailureRatesOfAGeneration() {
		List<AgeBandFailureRate> noAgeBands = List.of();
		List<RegistrationYearFailureRate> noRegistrationYears = List.of();
		List<Integer> years = List.of(2025);
		Generation e46 = new Generation("E46", "e46", 1998, 2004, "https://en.wikipedia.org/wiki/BMW_3_Series_(E46)");
		Generation e90 = new Generation("E90", "e90", 2005, 2011, "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)");
		List<Generation> generations = List.of(e46, e90);
		ModelFailureRates threeSeries = new ModelFailureRates("BMW", "3 Series", years, noAgeBands,
				noRegistrationYears, null, null, null, generations, e90);
		Optional<ModelFailureRates> found = Optional.of(threeSeries);
		given(failureRateService.forGeneration("bmw", "3-series", "e90")).willReturn(found);

		MvcTestResult result = mvc.get().uri("/api/models/bmw/3-series/e90").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				{
				  "make": "BMW",
				  "model": "3 Series",
				  "years": [2025],
				  "ageBands": [],
				  "registrationYears": [],
				  "generations": [
				    {
				      "code": "E46",
				      "slug": "e46",
				      "fromYear": 1998,
				      "toYear": 2004,
				      "source": "https://en.wikipedia.org/wiki/BMW_3_Series_(E46)"
				    },
				    {
				      "code": "E90",
				      "slug": "e90",
				      "fromYear": 2005,
				      "toYear": 2011,
				      "source": "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)"
				    }
				  ],
				  "generation": {
				    "code": "E90",
				    "slug": "e90",
				    "fromYear": 2005,
				    "toYear": 2011,
				    "source": "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)"
				  }
				}
				""");
	}

	@Test
	void returnsNotFoundForAnUnknownGeneration() {
		Optional<ModelFailureRates> notFound = Optional.empty();
		given(failureRateService.forGeneration("bmw", "3-series", "e21")).willReturn(notFound);

		MvcTestResult result = mvc.get().uri("/api/models/bmw/3-series/e21").exchange();

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
	}

	@Test
	void returnsTheFaultSubgroupsOfAModel() {
		FaultSubgroup parkingBrake = new FaultSubgroup("1.4", 30, 640, 0.047, 0.037, 0.031, 0.067);
		List<FaultSubgroup> brakes = List.of(parkingBrake);
		given(failureRateService.faultSubgroupsOfModel("toyota", "corolla", "1")).willReturn(Optional.of(brakes));

		MvcTestResult result = mvc.get().uri("/api/models/toyota/corolla/faults/1").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().isStrictlyEqualTo("""
				[
				  {
				    "code": "1.4",
				    "vehiclesWithFault": 30,
				    "vehicles": 640,
				    "share": 0.047,
				    "averageShare": 0.037,
				    "lower": 0.031,
				    "upper": 0.067
				  }
				]
				""");
	}

	@Test
	void returnsTheFaultSubgroupsOfAGeneration() {
		FaultSubgroup parkingBrake = new FaultSubgroup("1.4", 30, 640, 0.047, 0.037, 0.031, 0.067);
		List<FaultSubgroup> brakes = List.of(parkingBrake);
		given(failureRateService.faultSubgroupsOfGeneration("bmw", "3-series", "e90", "1"))
			.willReturn(Optional.of(brakes));

		MvcTestResult result = mvc.get().uri("/api/models/bmw/3-series/e90/faults/1").exchange();

		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson().extractingPath("$[0].code").isEqualTo("1.4");
	}

	@Test
	void returnsNotFoundForTheFaultsOfAnUnknownModelOrGeneration() {
		given(failureRateService.faultSubgroupsOfModel("toyota", "unknown", "1")).willReturn(Optional.empty());
		given(failureRateService.faultSubgroupsOfGeneration("bmw", "3-series", "e21", "1"))
			.willReturn(Optional.empty());

		MvcTestResult unknownModel = mvc.get().uri("/api/models/toyota/unknown/faults/1").exchange();
		MvcTestResult unknownGeneration = mvc.get().uri("/api/models/bmw/3-series/e21/faults/1").exchange();

		assertThat(unknownModel).hasStatus(HttpStatus.NOT_FOUND);
		assertThat(unknownGeneration).hasStatus(HttpStatus.NOT_FOUND);
	}

	@Test
	void returnsNotFoundForAnUnknownFaultGroup() {
		MvcTestResult result = mvc.get().uri("/api/models/toyota/corolla/faults/9").exchange();

		assertThat(result).hasStatus(HttpStatus.NOT_FOUND);
	}

}
