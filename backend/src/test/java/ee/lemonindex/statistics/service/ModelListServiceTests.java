package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.time.Year;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.statistics.family.ModelFamilies;
import ee.lemonindex.statistics.family.Slug;
import ee.lemonindex.statistics.model.AgeBandRate;
import ee.lemonindex.statistics.model.GenerationSummary;
import ee.lemonindex.statistics.model.MakeModel;
import ee.lemonindex.statistics.model.MakeModels;
import ee.lemonindex.statistics.model.ModelFailureRates;
import ee.lemonindex.statistics.model.ModelSummary;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class ModelListServiceTests {

	@Autowired
	ModelListService modelListService;

	@Autowired
	FailureRateService failureRateService;

	@Autowired
	JdbcClient jdbcClient;

	@Autowired
	ModelFamilies modelFamilies;

	int currentYear = Year.now().getValue();

	int lastYear = currentYear - 1;

	int twoYearsAgo = currentYear - 2;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate failure_count, fault_count, fault_count_total").update();
	}

	@Test
	void listsTheModelsWithMostInspectionResultsFirst() {
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 150, 30);
		insert("TOYOTA", "COROLLA", lastYear, 8, 200, 20);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 100, 10);

		List<ModelSummary> models = modelListService.models();

		assertThat(models)
			.extracting(ModelSummary::make, ModelSummary::model, ModelSummary::makeSlug, ModelSummary::modelSlug,
					ModelSummary::inspectionResults)
			.containsExactly(tuple("Toyota", "Corolla", "toyota", "corolla", 300L),
					tuple("Volkswagen", "Golf", "volkswagen", "golf", 150L));
	}

	@Test
	void givesTheFailureRateAndTheAverageOfEachAgeBand() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 300, 30);
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 150, 30);

		ModelSummary corolla = modelListService.models().getFirst();

		AgeBandRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.ageBand()).isEqualTo("8-9");
		assertThat(eightToNine.failureRate()).isCloseTo(0.1, within(1e-9));
		assertThat(eightToNine.averageFailureRate()).isCloseTo(60.0 / 450, within(1e-9));
	}

	@Test
	void givesTheGenerationsOfAModelOldestFirst() {
		insert("SKODA", "SUPERB", lastYear, 8, 100, 10);

		ModelSummary superb = modelListService.models().getFirst();

		GenerationSummary first = new GenerationSummary("3U", "3u", 2002, 2007);
		GenerationSummary second = new GenerationSummary("3T", "3t", 2008, 2014);
		GenerationSummary third = new GenerationSummary("3V", "3v", 2015, null);
		assertThat(superb.generations()).containsExactly(first, second, third);
	}

	@Test
	void givesNoGenerationsForAModelWithoutThem() {
		insert("LADA", "NIVA", lastYear, 8, 100, 10);

		ModelSummary niva = modelListService.models().getFirst();

		assertThat(niva.generations()).isEmpty();
	}

	@Test
	void leavesOutAModelWithoutAnAgeBand() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("TOYOTA", "YARIS", lastYear, 8, 99, 10);
		insert("TOYOTA", "AYGO", lastYear, 2, 500, 10);

		List<ModelSummary> models = modelListService.models();

		assertThat(models).extracting(ModelSummary::modelSlug).containsExactly("corolla");
	}

	@Test
	void ignoresTheCurrentYear() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 50);

		List<ModelSummary> models = modelListService.models();

		assertThat(models).isEmpty();
	}

	@Test
	void namesTheModelAfterItsMostCommonSpelling() {
		insert("LAND ROVER", "DISCOVERY", lastYear, 8, 40, 4);
		insert("LAND-ROVER", "DISCOVERY", lastYear, 8, 80, 8);

		ModelSummary discovery = modelListService.models().getFirst();

		assertThat(discovery.make()).isEqualTo("Land-Rover");
		assertThat(discovery.makeSlug()).isEqualTo("land-rover");
		assertThat(discovery.inspectionResults()).isEqualTo(120L);
	}

	@Test
	void listsTheModelsOfAMakeWithTheLowestRatioFirst() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 200, 40);
		insert("TOYOTA", "YARIS", lastYear, 8, 100, 10);
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 100, 30);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		assertThat(toyota.make()).isEqualTo("Toyota");
		assertThat(toyota.makeSlug()).isEqualTo("toyota");
		assertThat(toyota.models())
			.extracting(MakeModel::model, MakeModel::modelSlug, MakeModel::inspectionResults)
			.containsExactly(tuple("Yaris", "yaris", 100L), tuple("Corolla", "corolla", 200L));
	}

	@Test
	void ordersModelsOfAMakeWithTheSameRatioBySlug() {
		insert("TOYOTA", "YARIS", lastYear, 8, 100, 10);
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		assertThat(toyota.models()).extracting(MakeModel::modelSlug).containsExactly("corolla", "yaris");
	}

	@Test
	void listsAModelWithoutAnOverallComparisonLast() {
		insert("TOYOTA", "AYGO", lastYear, 4, 100, 0);
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		assertThat(toyota.models()).extracting(MakeModel::modelSlug).containsExactly("corolla", "aygo");
		assertThat(toyota.models().getLast().overall()).isNull();
	}

	@Test
	void comparesAModelOfAMakeWithTheCarsOfAllMakes() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 300, 30);
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 150, 30);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		MakeModel corolla = toyota.models().getFirst();
		assertThat(corolla.overall().failedVehicles()).isEqualTo(30L);
		assertThat(corolla.overall().expectedFailedVehicles()).isCloseTo(40, within(1e-9));
		assertThat(corolla.overall().ratio()).isCloseTo(0.75, within(1e-9));
		AgeBandRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.ageBand()).isEqualTo("8-9");
		assertThat(eightToNine.failureRate()).isCloseTo(0.1, within(1e-9));
		assertThat(eightToNine.averageFailureRate()).isCloseTo(60.0 / 450, within(1e-9));
	}

	@Test
	void givesTheSameOverallComparisonAsTheModelPage() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 300, 30);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 12, 120, 40);
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 150, 30);
		insert("VOLKSWAGEN", "GOLF", twoYearsAgo, 12, 150, 30);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();
		assertThat(toyota.models().getFirst().overall()).isEqualTo(corolla.overall());
	}

	@Test
	void leavesOutAModelOfAMakeWithoutAnAgeBand() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("TOYOTA", "YARIS", lastYear, 8, 99, 10);

		MakeModels toyota = modelListService.forMake("toyota").orElseThrow();

		assertThat(toyota.models()).extracting(MakeModel::modelSlug).containsExactly("corolla");
	}

	@Test
	void returnsNothingForAMakeWithoutAnAgeBand() {
		insert("TOYOTA", "YARIS", lastYear, 8, 99, 10);

		Optional<MakeModels> toyota = modelListService.forMake("toyota");

		assertThat(toyota).isEmpty();
	}

	@Test
	void returnsNothingForAnUnknownMake() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<MakeModels> unknown = modelListService.forMake("unknown");

		assertThat(unknown).isEmpty();
	}

	@Test
	void returnsNothingForAMakeWithOnlyTheCurrentYear() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 50);
		insert("VOLKSWAGEN", "GOLF", lastYear, 8, 100, 10);

		Optional<MakeModels> toyota = modelListService.forMake("toyota");

		assertThat(toyota).isEmpty();
	}

	@Test
	void namesTheMakeAfterItsMostCommonSpelling() {
		insert("LAND-ROVER", "FREELANDER", lastYear, 8, 100, 1);
		insert("LAND ROVER", "DISCOVERY", lastYear, 8, 200, 40);

		MakeModels landRover = modelListService.forMake("land-rover").orElseThrow();

		assertThat(landRover.make()).isEqualTo("Land Rover");
		assertThat(landRover.models()).extracting(MakeModel::modelSlug).containsExactly("freelander", "discovery");
	}

	@Test
	void addsUpTheVehiclesOfAMakeSpellingAcrossModels() {
		insert("LAND-ROVER", "FREELANDER", lastYear, 8, 120, 10);
		insert("LAND-ROVER", "DEFENDER", lastYear, 8, 120, 10);
		insert("LAND ROVER", "DISCOVERY", lastYear, 8, 200, 40);

		MakeModels landRover = modelListService.forMake("land-rover").orElseThrow();

		assertThat(landRover.make()).isEqualTo("Land-Rover");
	}

	@Test
	void namesTheMakeAfterTheFirstSpellingWhenTwoAreEquallyCommon() {
		insert("LAND-ROVER", "FREELANDER", lastYear, 8, 200, 10);
		insert("LAND ROVER", "DISCOVERY", lastYear, 8, 200, 40);

		MakeModels landRover = modelListService.forMake("land-rover").orElseThrow();

		assertThat(landRover.make()).isEqualTo("Land Rover");
	}

	void insert(String make, String model, int inspectionYear, int vehicleAge, int vehicles, int failedVehicles) {
		String family = modelFamilies.familyOf(make, model);
		String canonicalMake = modelFamilies.canonicalMake(make);
		String makeSlug = Slug.of(canonicalMake);
		String familySlug = Slug.of(family);
		jdbcClient.sql("""
				insert into failure_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, vehicles, failed_vehicles)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :vehicles, :failedVehicles)
				""")
			.param("make", make)
			.param("model", model)
			.param("family", family)
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("inspectionYear", inspectionYear)
			.param("vehicleAge", vehicleAge)
			.param("vehicles", vehicles)
			.param("failedVehicles", failedVehicles)
			.update();
	}

}
