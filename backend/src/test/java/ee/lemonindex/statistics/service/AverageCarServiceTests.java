package ee.lemonindex.statistics.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Year;
import java.util.List;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.statistics.model.AgeFailureRate;
import ee.lemonindex.statistics.model.AgeFaultShare;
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

		insertFaultTotal("1", 20);
		insertFaultTotal("1.1", 15);

		AverageCar averageCar = averageCarService.averageCar();

		AgeFaultShare brakes = new AgeFaultShare("1", 0.1);
		assertThat(averageCar.years()).containsExactly(lastYear);
		assertThat(averageCar.ages()).containsExactly(new AgeFailureRate(8, 200, 0.2, List.of(brakes)));
	}

	@Test
	void hasNoAgesWithoutInspections() {
		AverageCar averageCar = averageCarService.averageCar();

		assertThat(averageCar.years()).isEmpty();
		assertThat(averageCar.ages()).isEmpty();
	}

	private void insertFaultTotal(String code, int vehiclesWithFault) {
		jdbcClient.sql("""
				insert into fault_count_total (inspection_year, code, vehicle_age, vehicles_with_fault)
				values (:inspectionYear, :code, 8, :vehiclesWithFault)
				""")
			.param("inspectionYear", lastYear)
			.param("code", code)
			.param("vehiclesWithFault", vehiclesWithFault)
			.update();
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
