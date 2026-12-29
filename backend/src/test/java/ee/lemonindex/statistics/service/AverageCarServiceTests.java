package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Year;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AverageCar;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class AverageCarServiceTests {

	@Autowired
	AverageCarService averageCarService;

	@Autowired
	JdbcClient jdbcClient;

	int currentYear = Year.now().getValue();

	int lastYear = currentYear - 1;

	@BeforeEach
	void emptyTables() {
		jdbcClient.sql("truncate failure_count, fault_count, fault_count_total").update();
	}

	@Test
	void countsEveryModelOfTheLatestFullYears() {
		insert("GOLF", lastYear, 100, 10);
		insert("PASSAT", lastYear, 100, 30);
		insert("GOLF", currentYear, 100, 90);

		AverageCar averageCar = averageCarService.averageCar();

		assertThat(averageCar.years()).containsExactly(lastYear);
		assertThat(averageCar.ages()).containsExactly(new AgeFailureRate(8, 200, 0.2));
	}

	@Test
	void hasNoAgesWithoutInspections() {
		AverageCar averageCar = averageCarService.averageCar();

		assertThat(averageCar.years()).isEmpty();
		assertThat(averageCar.ages()).isEmpty();
	}

	private void insert(String model, int inspectionYear, int vehicles, int failedVehicles) {
		jdbcClient.sql("""
				insert into failure_count (make, model, family, make_slug, family_slug, inspection_year,
					vehicle_age, vehicles, failed_vehicles)
				values ('VOLKSWAGEN', :model, :model, 'volkswagen', lower(:model), :inspectionYear, 8,
					:vehicles, :failedVehicles)
				""")
			.param("model", model)
			.param("inspectionYear", inspectionYear)
			.param("vehicles", vehicles)
			.param("failedVehicles", failedVehicles)
			.update();
	}

}
