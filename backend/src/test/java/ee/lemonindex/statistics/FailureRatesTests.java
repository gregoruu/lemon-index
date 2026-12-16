package ee.lemonindex.statistics;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.time.Year;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class FailureRatesTests {

	@Autowired
	FailureRates failureRates;

	@Autowired
	JdbcClient jdbcClient;

	int currentYear = Year.now().getValue();

	int lastYear = currentYear - 1;

	int twoYearsAgo = currentYear - 2;

	int threeYearsAgo = currentYear - 3;

	@BeforeEach
	void emptyTable() {
		jdbcClient.sql("truncate failure_count").update();
	}

	@Test
	void poolsTheTwoLatestFullYears() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 60, 6);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 40, 4);
		insert("TOYOTA", "COROLLA", threeYearsAgo, 8, 500, 500);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(twoYearsAgo, lastYear);
		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void ignoresTheCurrentYear() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 500);
		insert("TOYOTA", "COROLLA", lastYear, 8, 60, 6);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 40, 4);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void usesTheOnlyFullYearWhenThereIsOne() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 500);
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(lastYear);
		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void returnsNothingWhenNoFullYearIsImported() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 100, 10);

		Optional<ModelFailureRates> corolla = failureRates.forModel("toyota", "corolla");

		assertThat(corolla).isEmpty();
	}

	@Test
	void returnsNothingForAnUnknownModel() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> unknown = failureRates.forModel("toyota", "unknown");

		assertThat(unknown).isEmpty();
	}

	@Test
	void returnsNoBandsWhenEveryBandHasTooFewVehicles() {
		insert("BMW", "520D", lastYear, 4, 65, 2);
		insert("BMW", "520D", lastYear, 10, 99, 9);

		Optional<ModelFailureRates> bmw = failureRates.forModel("bmw", "520d");

		List<Integer> years = List.of(lastYear);
		List<AgeBandFailureRate> noAgeBands = List.of();
		ModelFailureRates withoutAgeBands = new ModelFailureRates("BMW", "520D", years, noAgeBands, null);
		assertThat(bmw).contains(withoutAgeBands);
	}

	@Test
	void returnsNothingForTheRawName() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> corolla = failureRates.forModel("TOYOTA", "COROLLA");

		assertThat(corolla).isEmpty();
	}

	@Test
	void poolsSpellingsWithTheSameSlugs() {
		insert("AUDI", "A5 COUPE", lastYear, 8, 90, 9);
		insert("AUDI", "A5 COUPÉ", lastYear, 8, 10, 1);

		ModelFailureRates a5Coupe = failureRates.forModel("audi", "a5-coupe").orElseThrow();

		List<AgeBandFailureRate> ageBands = a5Coupe.ageBands();
		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void namesTheModelAfterItsMostCommonSpelling() {
		insert("RENAULT", "ARKANA / MEGANE CONQUEST", lastYear, 4, 18, 1);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST (*)", lastYear, 4, 47, 3);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST", twoYearsAgo, 5, 40, 2);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST (*)", currentYear, 4, 500, 50);

		ModelFailureRates arkana = failureRates.forModel("renault", "arkana-megane-conquest").orElseThrow();

		String model = arkana.model();
		assertThat(model).isEqualTo("ARKANA / MEGANE CONQUEST");
	}

	@Test
	void averagesOverAllModels() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("VOLVO", "S60", twoYearsAgo, 9, 390, 80);
		insert("LADA", "NIVA", lastYear, 8, 10, 10);
		insert("VOLVO", "S60", lastYear, 12, 500, 500);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands()).hasSize(1);
		AgeBandFailureRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.2, within(1e-6));
	}

	@Test
	void comparesEachBandWithTheAverageCar() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 5);
		insert("VOLVO", "S60", lastYear, 8, 900, 295);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::comparison)
			.containsExactly(tuple("8-9", Comparison.BETTER));
	}

	@Test
	void comparesTheWholeModelWithTheAverageCarOfTheSameAge() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 5);
		insert("TOYOTA", "COROLLA", lastYear, 12, 100, 10);
		insert("VOLVO", "S60", lastYear, 8, 900, 295);
		insert("VOLVO", "S60", lastYear, 12, 900, 390);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		OverallComparison overall = corolla.overall();
		assertThat(overall.failedVehicles()).isEqualTo(15L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(70, within(1e-6));
		assertThat(overall.comparison()).isEqualTo(Comparison.BETTER);
	}

	@Test
	void averagesOnlyOverThePooledYears() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("VOLVO", "S60", twoYearsAgo, 8, 100, 30);
		insert("VOLVO", "S60", currentYear, 8, 400, 400);
		insert("VOLVO", "S60", threeYearsAgo, 8, 400, 400);

		ModelFailureRates corolla = failureRates.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands()).hasSize(1);
		AgeBandFailureRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.2, within(1e-6));
	}

	void insert(String make, String model, int inspectionYear, int vehicleAge, int vehicles, int failedVehicles) {
		String makeSlug = Slug.of(make);
		String modelSlug = Slug.of(model);
		jdbcClient.sql("""
				insert into failure_count (make, model, make_slug, model_slug, inspection_year, vehicle_age,
					vehicles, failed_vehicles)
				values (:make, :model, :makeSlug, :modelSlug, :inspectionYear, :vehicleAge,
					:vehicles, :failedVehicles)
				""")
			.param("make", make)
			.param("model", model)
			.param("makeSlug", makeSlug)
			.param("modelSlug", modelSlug)
			.param("inspectionYear", inspectionYear)
			.param("vehicleAge", vehicleAge)
			.param("vehicles", vehicles)
			.param("failedVehicles", failedVehicles)
			.update();
	}

}
