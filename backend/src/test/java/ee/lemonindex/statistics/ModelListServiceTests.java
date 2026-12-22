package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.time.Year;
import java.util.List;

import ee.lemonindex.TestcontainersConfiguration;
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
	JdbcClient jdbcClient;

	@Autowired
	ModelFamilies modelFamilies;

	int currentYear = Year.now().getValue();

	int lastYear = currentYear - 1;

	int twoYearsAgo = currentYear - 2;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate failure_count, fault_count").update();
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
