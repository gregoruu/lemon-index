package ee.lemonindex.statistics;

import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Component
public class FailureRates {

	private final JdbcClient jdbcClient;

	FailureRates(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
	public Optional<ModelFailureRates> forModel(String make, String model) {
		List<Integer> years = lastTwoFullYears();
		if (years.isEmpty()) {
			return Optional.empty();
		}
		List<AgeCount> modelCounts = countsByAge(make, model, years);
		if (modelCounts.isEmpty()) {
			return Optional.empty();
		}
		List<AgeCount> allCounts = allModelCountsByAge(years);
		List<AgeBandFailureRate> ageBands = FailureRateCalculator.ageBands(modelCounts, allCounts);
		ModelFailureRates failureRates = new ModelFailureRates(make, model, years, ageBands);
		return Optional.of(failureRates);
	}

	private List<Integer> lastTwoFullYears() {
		List<Integer> importedYears = jdbcClient
			.sql("select distinct inspection_year from failure_count order by inspection_year desc")
			.query(Integer.class)
			.list();
		int currentYear = Year.now().getValue();
		List<Integer> years = new ArrayList<>();
		for (int year : importedYears) {
			if (year < currentYear && years.size() < 2) {
				years.add(year);
			}
		}
		return years.reversed();
	}

	private List<AgeCount> countsByAge(String make, String model, List<Integer> years) {
		return jdbcClient.sql("""
				select vehicle_age, sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where make = :make and model = :model and inspection_year in (:years)
				group by vehicle_age
				""")
			.param("make", make)
			.param("model", model)
			.param("years", years)
			.query(AgeCount.class)
			.list();
	}

	private List<AgeCount> allModelCountsByAge(List<Integer> years) {
		return jdbcClient.sql("""
				select vehicle_age, sum(vehicles) as vehicles, sum(failed_vehicles) as failed_vehicles
				from failure_count
				where inspection_year in (:years)
				group by vehicle_age
				""")
			.param("years", years)
			.query(AgeCount.class)
			.list();
	}

}
