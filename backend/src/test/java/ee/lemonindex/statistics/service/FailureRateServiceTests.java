package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;
import static org.assertj.core.api.Assertions.within;

import java.time.Year;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.statistics.family.Generations;
import ee.lemonindex.statistics.family.ModelFamilies;
import ee.lemonindex.statistics.family.Slug;
import ee.lemonindex.statistics.model.AgeBandFailureRate;
import ee.lemonindex.statistics.model.Comparison;
import ee.lemonindex.statistics.model.FaultGroup;
import ee.lemonindex.statistics.model.FaultSubgroup;
import ee.lemonindex.statistics.model.Generation;
import ee.lemonindex.statistics.model.ModelFailureRates;
import ee.lemonindex.statistics.model.OverallComparison;
import ee.lemonindex.statistics.model.RegistrationYearFailureRate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class FailureRateServiceTests {

	@Autowired
	FailureRateService failureRateService;

	@Autowired
	JdbcClient jdbcClient;

	@Autowired
	ModelFamilies modelFamilies;

	@Autowired
	Generations generations;

	int currentYear = Year.now().getValue();

	int lastYear = currentYear - 1;

	int twoYearsAgo = currentYear - 2;

	int threeYearsAgo = currentYear - 3;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate failure_count, fault_count, fault_count_total").update();
	}

	@Test
	void countsOnlyTheThreeLatestFullYears() {
		insert("TOYOTA", "COROLLA", lastYear - 3, 8, 500, 400);
		insert("TOYOTA", "COROLLA", lastYear - 2, 8, 100, 10);
		insert("TOYOTA", "COROLLA", lastYear - 1, 8, 100, 10);
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(lastYear - 2, lastYear - 1, lastYear);
		assertThat(corolla.registrationYearTotal().vehicles()).isEqualTo(300L);
		assertThat(corolla.registrationYearTotal().failedVehicles()).isEqualTo(30L);
	}

	@Test
	void poolsTheLatestFullYears() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 60, 6);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 40, 4);
		insert("TOYOTA", "COROLLA", threeYearsAgo, 8, 100, 10);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(threeYearsAgo, twoYearsAgo, lastYear);
		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 200L, 20L));
	}

	@Test
	void ignoresTheCurrentYear() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 500);
		insert("TOYOTA", "COROLLA", lastYear, 8, 60, 6);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 40, 4);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(twoYearsAgo, lastYear);
		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void usesTheOnlyFullYearWhenThereIsOne() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 500, 500);
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.years()).containsExactly(lastYear);
		assertThat(corolla.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void returnsNothingWhenNoFullYearIsImported() {
		insert("TOYOTA", "COROLLA", currentYear, 8, 100, 10);

		Optional<ModelFailureRates> corolla = failureRateService.forModel("toyota", "corolla");

		assertThat(corolla).isEmpty();
	}

	@Test
	void returnsNothingForAnUnknownModel() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> unknown = failureRateService.forModel("toyota", "unknown");

		assertThat(unknown).isEmpty();
	}

	@Test
	void returnsNoBandsWhenEveryBandHasTooFewVehicles() {
		insert("BMW", "520D", lastYear, 4, 65, 2);
		insert("BMW", "520D", lastYear, 10, 99, 9);

		Optional<ModelFailureRates> bmw = failureRateService.forModel("bmw", "5-series");

		List<Integer> years = List.of(lastYear);
		List<AgeBandFailureRate> noAgeBands = List.of();
		List<RegistrationYearFailureRate> noRegistrationYears = List.of();
		List<Generation> fiveSeriesGenerations = generations.of("BMW", "5 SERIES");
		ModelFailureRates withoutAgeBands = new ModelFailureRates("BMW", "5 Series", years, noAgeBands,
				noRegistrationYears, null, null, null, fiveSeriesGenerations, null);
		assertThat(bmw).contains(withoutAgeBands);
	}

	@Test
	void returnsNothingForTheRawName() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> corolla = failureRateService.forModel("TOYOTA", "COROLLA");

		assertThat(corolla).isEmpty();
	}

	@Test
	void returnsNothingForTheSlugOfARawSpelling() {
		insert("VOLKSWAGEN", "PASSAT VARIANT", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> passatVariant = failureRateService.forModel("volkswagen", "passat-variant");

		assertThat(passatVariant).isEmpty();
	}

	@Test
	void poolsTheSpellingsOfAFamily() {
		insert("VOLKSWAGEN", "PASSAT", lastYear, 8, 90, 9);
		insert("VOLKSWAGEN", "PASSAT VARIANT", lastYear, 8, 10, 1);

		ModelFailureRates passat = failureRateService.forModel("volkswagen", "passat").orElseThrow();

		List<AgeBandFailureRate> ageBands = passat.ageBands();
		assertThat(ageBands)
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void namesTheMakeAndModelByTheDisplayNamesOfTheFamily() {
		insert("VOLKSWAGEN", "PASSAT VARIANT", lastYear, 8, 100, 10);

		ModelFailureRates passat = failureRateService.forModel("volkswagen", "passat").orElseThrow();

		assertThat(passat.make()).isEqualTo("Volkswagen");
		assertThat(passat.model()).isEqualTo("Passat");
	}

	@Test
	void namesTheModelByTheListedDisplayName() {
		insert("HYUNDAI", "I30 CW", lastYear, 8, 100, 10);

		ModelFailureRates i30 = failureRateService.forModel("hyundai", "i30").orElseThrow();

		assertThat(i30.model()).isEqualTo("i30");
	}

	@Test
	void poolsTheSpellingsOfAMake() {
		insert("TESLA MOTORS", "MODEL S", lastYear, 8, 60, 6);
		insert("TESLA", "MODEL S", lastYear, 8, 40, 4);

		ModelFailureRates modelS = failureRateService.forModel("tesla", "model-s").orElseThrow();

		assertThat(modelS.make()).isEqualTo("Tesla");
		assertThat(modelS.ageBands())
			.extracting(AgeBandFailureRate::ageBand, AgeBandFailureRate::vehicles, AgeBandFailureRate::failedVehicles)
			.containsExactly(tuple("8-9", 100L, 10L));
	}

	@Test
	void namesTheMakeByTheListedDisplayName() {
		insert("KIA", "SPORTAGE", lastYear, 8, 100, 10);

		ModelFailureRates sportage = failureRateService.forModel("kia", "sportage").orElseThrow();

		assertThat(sportage.make()).isEqualTo("Kia");
	}

	@Test
	void findsABmwIUnderBmw() {
		insert("BMW I", "I3", lastYear, 8, 100, 10);

		ModelFailureRates i3 = failureRateService.forModel("bmw", "i3").orElseThrow();

		assertThat(i3.make()).isEqualTo("BMW");
	}

	@Test
	void namesTheModelAfterItsMostCommonSpelling() {
		insert("RENAULT", "ARKANA / MEGANE CONQUEST", lastYear, 4, 18, 1);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST (*)", lastYear, 4, 47, 3);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST", twoYearsAgo, 5, 40, 2);
		insert("RENAULT", "ARKANA / MEGANE CONQUEST (*)", currentYear, 4, 500, 50);

		ModelFailureRates arkana = failureRateService.forModel("renault", "arkana-megane-conquest").orElseThrow();

		String model = arkana.model();
		assertThat(model).isEqualTo("Arkana / Megane Conquest");
	}

	@Test
	void averagesOverAllModels() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("VOLVO", "S60", lastYear, 8, 390, 80);
		insert("LADA", "NIVA", lastYear, 8, 10, 10);
		insert("VOLVO", "S60", lastYear, 12, 500, 500);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands()).hasSize(1);
		AgeBandFailureRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.2, within(1e-6));
	}

	@Test
	void comparesEachBandWithTheAverageCar() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 5);
		insert("VOLVO", "S60", lastYear, 8, 900, 295);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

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

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		OverallComparison overall = corolla.overall();
		assertThat(overall.failedVehicles()).isEqualTo(15L);
		assertThat(overall.expectedFailedVehicles()).isCloseTo(70, within(1e-6));
		assertThat(overall.comparison()).isEqualTo(Comparison.BETTER);
	}

	@Test
	void comparesEachInspectionYearWithTheAverageCarOfThatYear() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 300, 30);
		insert("TOYOTA", "COROLLA", twoYearsAgo, 8, 100, 10);
		insert("VOLVO", "S60", lastYear, 8, 700, 270);
		insert("VOLVO", "S60", twoYearsAgo, 8, 900, 90);
		insert("VOLVO", "S60", currentYear, 8, 400, 400);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.ageBands()).hasSize(1);
		AgeBandFailureRate eightToNine = corolla.ageBands().getFirst();
		assertThat(eightToNine.averageFailureRate()).isCloseTo(0.25, within(1e-6));
	}

	@Test
	void comparesEachFaultGroupWithTheAverageCarOfTheSameAge() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("VOLVO", "S60", lastYear, 8, 900, 90);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "2", 10);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "2.1", 10);
		insertFault("VOLVO", "S60", lastYear, 8, "2", 10);
		insertFault("VOLVO", "S60", lastYear, 8, "2.1", 10);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		FaultGroup steering = corolla.faultGroups().getFirst();
		assertThat(steering.code()).isEqualTo("2");
		assertThat(steering.vehiclesWithFault()).isEqualTo(10L);
		assertThat(steering.share()).isCloseTo(0.1, within(1e-9));
		assertThat(steering.averageShare()).isCloseTo(0.02, within(1e-9));
	}

	@Test
	void givesTheSubgroupsOfOnlyTheAskedFaultGroup() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "2", 10);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "2.1", 10);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "1.4", 20);

		List<FaultSubgroup> steering = failureRateService.faultSubgroupsOfModel("toyota", "corolla", "2")
			.orElseThrow();

		assertThat(steering).extracting(FaultSubgroup::code, FaultSubgroup::vehiclesWithFault)
			.containsExactly(tuple("2.1", 10L));
	}

	@Test
	void givesTheSubgroupsOfOnlyTheAskedGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 400, 40);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);
		insertFault("BMW", "3 SERIES", lastYear, lastYear - 2004, "1.4", 50);
		insertFault("BMW", "3 SERIES", lastYear, lastYear - 2005, "1.4", 7);

		List<FaultSubgroup> brakes = failureRateService.faultSubgroupsOfGeneration("bmw", "3-series", "e90", "1")
			.orElseThrow();

		assertThat(brakes).extracting(FaultSubgroup::code, FaultSubgroup::vehiclesWithFault)
			.containsExactly(tuple("1.4", 7L));
	}

	@Test
	void hasNoSubgroupsWhenNoBandIsShown() {
		insert("BMW", "520D", lastYear, 10, 99, 9);
		insertFault("BMW", "520D", lastYear, 10, "1.4", 3);

		assertThat(failureRateService.faultSubgroupsOfModel("bmw", "5-series", "1")).hasValue(List.of());
	}

	@Test
	void findsNoSubgroupsOfAnUnknownModelOrGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);

		assertThat(failureRateService.faultSubgroupsOfModel("bmw", "unknown", "1")).isEmpty();
		assertThat(failureRateService.faultSubgroupsOfGeneration("bmw", "3-series", "e21", "1")).isEmpty();
	}

	@Test
	void givesEveryFaultGroupEvenWithoutFaults() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		assertThat(corolla.faultGroups()).extracting(FaultGroup::code)
			.containsExactly("0", "1", "2", "3", "4", "5", "6", "7", "8");
	}

	@Test
	void ignoresTheFaultsOfTheCurrentYear() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);
		insert("TOYOTA", "COROLLA", currentYear, 8, 100, 10);
		insertFault("TOYOTA", "COROLLA", lastYear, 8, "4", 5);
		insertFault("TOYOTA", "COROLLA", currentYear, 8, "4", 50);

		ModelFailureRates corolla = failureRateService.forModel("toyota", "corolla").orElseThrow();

		FaultGroup lights = corolla.faultGroups().getFirst();
		assertThat(lights.code()).isEqualTo("4");
		assertThat(lights.vehiclesWithFault()).isEqualTo(5L);
		assertThat(lights.averageShare()).isCloseTo(0.05, within(1e-9));
	}

	@Test
	void countsTheFaultsOfAllSpellingsOfTheModel() {
		insert("AUDI", "A5 COUPE", lastYear, 8, 90, 9);
		insert("AUDI", "A5 COUPÉ", lastYear, 8, 10, 1);
		insertFault("AUDI", "A5 COUPE", lastYear, 8, "6", 4);
		insertFault("AUDI", "A5 COUPÉ", lastYear, 8, "6", 1);

		ModelFailureRates a5 = failureRateService.forModel("audi", "a5").orElseThrow();

		FaultGroup body = a5.faultGroups().getFirst();
		assertThat(body.code()).isEqualTo("6");
		assertThat(body.vehiclesWithFault()).isEqualTo(5L);
	}

	@Test
	void leavesOutTheFaultGroupsWhenNoBandIsShown() {
		insert("BMW", "520D", lastYear, 10, 99, 9);
		insertFault("BMW", "520D", lastYear, 10, "1", 3);

		ModelFailureRates bmw = failureRateService.forModel("bmw", "5-series").orElseThrow();

		assertThat(bmw.faultGroups()).isNull();
	}

	@Test
	void countsTheCarsFirstRegisteredFromTheFirstToTheLastYearOfTheGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 400, 40);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2011, 200, 20);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2012, 800, 80);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		long vehicles = e90.ageBands().stream().mapToLong(AgeBandFailureRate::vehicles).sum();
		assertThat(vehicles).isEqualTo(300L);
	}

	@Test
	void countsEveryCarFromTheStartYearOfTheNewestGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2018, 400, 40);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2019, 100, 10);
		insert("BMW", "3 SERIES", lastYear, 4, 200, 20);

		ModelFailureRates g20 = failureRateService.forGeneration("bmw", "3-series", "g20").orElseThrow();

		long vehicles = g20.ageBands().stream().mapToLong(AgeBandFailureRate::vehicles).sum();
		assertThat(vehicles).isEqualTo(300L);
	}

	@Test
	void countsOnlyTheFaultsOfTheGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 400, 40);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2012, 800, 80);
		insertFault("BMW", "3 SERIES", lastYear, lastYear - 2005, "1", 7);
		insertFault("BMW", "3 SERIES", lastYear, lastYear - 2004, "1", 50);
		insertFault("BMW", "3 SERIES", lastYear, lastYear - 2012, "1", 50);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		FaultGroup brakes = e90.faultGroups().getFirst();
		assertThat(brakes.code()).isEqualTo("1");
		assertThat(brakes.vehiclesWithFault()).isEqualTo(7L);
	}

	@Test
	void countsEveryGenerationOnTheModelPage() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 400, 40);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);

		ModelFailureRates threeSeries = failureRateService.forModel("bmw", "3-series").orElseThrow();

		long vehicles = threeSeries.ageBands().stream().mapToLong(AgeBandFailureRate::vehicles).sum();
		assertThat(vehicles).isEqualTo(500L);
	}

	@Test
	void returnsNothingForAnUnknownGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);

		Optional<ModelFailureRates> unknown = failureRateService.forGeneration("bmw", "3-series", "e21");

		assertThat(unknown).isEmpty();
	}

	@Test
	void returnsNothingForAGenerationOfAnUnknownModel() {
		insert("TOYOTA", "COROLLA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> unknown = failureRateService.forGeneration("bmw", "3-series", "e90");

		assertThat(unknown).isEmpty();
	}

	@Test
	void returnsNothingForAGenerationOfAModelWithoutGenerations() {
		insert("LADA", "NIVA", lastYear, 8, 100, 10);

		Optional<ModelFailureRates> unknown = failureRateService.forGeneration("lada", "niva", "e90");

		assertThat(unknown).isEmpty();
	}

	@Test
	void listsTheGenerationsOfTheModel() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);

		ModelFailureRates threeSeries = failureRateService.forModel("bmw", "3-series").orElseThrow();

		assertThat(threeSeries.generations()).extracting(Generation::slug)
			.containsExactly("e36", "e46", "e90", "f30", "g20");
		assertThat(threeSeries.generation()).isNull();
	}

	@Test
	void listsNoGenerationsForAModelWithoutAGenerationTable() {
		insert("LADA", "NIVA", lastYear, 8, 100, 10);

		ModelFailureRates niva = failureRateService.forModel("lada", "niva").orElseThrow();

		assertThat(niva.generations()).isEmpty();
	}

	@Test
	void namesTheGenerationAndItsSiblingsOnAGenerationResponse() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 10);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		Generation expected = new Generation("E90", "e90", 2005, 2011,
				"https://en.wikipedia.org/wiki/BMW_3_Series_(E90)");
		assertThat(e90.generation()).isEqualTo(expected);
		assertThat(e90.generations()).hasSize(5);
		assertThat(e90.model()).isEqualTo("3 Series");
	}

	@Test
	void findsTheGenerationsByTheCanonicalMake() {
		insert("MERCEDES-AMG", "E 220 CDI", lastYear, lastYear - 2010, 100, 10);

		ModelFailureRates eClass = failureRateService.forModel("mercedes-benz", "e-class").orElseThrow();

		assertThat(eClass.generations()).extracting(Generation::code).contains("W211", "W212");
	}

	@Test
	void findsAGenerationByTheCanonicalMake() {
		insert("MERCEDES-AMG", "E 220 CDI", lastYear, lastYear - 2010, 100, 10);

		Optional<ModelFailureRates> w212 = failureRateService.forGeneration("mercedes-benz", "e-class", "w212");

		assertThat(w212).isPresent();
	}

	@Test
	void listsOnlyTheRegistrationYearsOfTheGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 100, 30);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 20);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2006, 100, 10);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		assertThat(e90.registrationYears()).extracting(RegistrationYearFailureRate::fromYear)
			.containsExactly(2005, 2006);
	}

	@Test
	void totalsOnlyTheRegistrationYearsOfTheGeneration() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 100, 30);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 20);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2006, 100, 10);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		RegistrationYearFailureRate total = e90.registrationYearTotal();
		assertThat(total.vehicles()).isEqualTo(200L);
		assertThat(total.failedVehicles()).isEqualTo(30L);
	}

	@Test
	void totalsEveryRegistrationYearOnTheModelPage() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 100, 30);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 100, 20);

		ModelFailureRates threeSeries = failureRateService.forModel("bmw", "3-series").orElseThrow();

		RegistrationYearFailureRate total = threeSeries.registrationYearTotal();
		assertThat(total.vehicles()).isEqualTo(200L);
		assertThat(total.failedVehicles()).isEqualTo(50L);
	}

	@Test
	void hasNoTotalForAGenerationWithTooFewResults() {
		insert("BMW", "3 SERIES", lastYear, lastYear - 2004, 100, 30);
		insert("BMW", "3 SERIES", lastYear, lastYear - 2005, 99, 20);

		ModelFailureRates e90 = failureRateService.forGeneration("bmw", "3-series", "e90").orElseThrow();

		assertThat(e90.registrationYears()).isEmpty();
		assertThat(e90.registrationYearTotal()).isNull();
	}

	void insertFault(String make, String model, int inspectionYear, int vehicleAge, String code,
			int vehiclesWithFault) {
		String family = modelFamilies.familyOf(make, model);
		String canonicalMake = modelFamilies.canonicalMake(make);
		String makeSlug = Slug.of(canonicalMake);
		String familySlug = Slug.of(family);
		jdbcClient.sql("""
				insert into fault_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, code, vehicles_with_fault)
				values (:make, :model, :family, :makeSlug, :familySlug, :inspectionYear,
					:vehicleAge, :code, :vehiclesWithFault)
				""")
			.param("make", make)
			.param("model", model)
			.param("family", family)
			.param("makeSlug", makeSlug)
			.param("familySlug", familySlug)
			.param("inspectionYear", inspectionYear)
			.param("vehicleAge", vehicleAge)
			.param("code", code)
			.param("vehiclesWithFault", vehiclesWithFault)
			.update();
		addToTotal(inspectionYear, vehicleAge, code, vehiclesWithFault);
	}

	void addToTotal(int inspectionYear, int vehicleAge, String code, int vehiclesWithFault) {
		jdbcClient.sql("""
				insert into fault_count_total (inspection_year, code, vehicle_age, vehicles_with_fault)
				values (:inspectionYear, :code, :vehicleAge, :vehiclesWithFault)
				on conflict (inspection_year, code, vehicle_age) do update
				set vehicles_with_fault = fault_count_total.vehicles_with_fault + excluded.vehicles_with_fault
				""")
			.param("inspectionYear", inspectionYear)
			.param("code", code)
			.param("vehicleAge", vehicleAge)
			.param("vehiclesWithFault", vehiclesWithFault)
			.update();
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
