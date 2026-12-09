package ee.lemonindex.inspection;

import java.util.stream.Stream;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class PeriodicInspections {

	private final JdbcClient jdbcClient;

	PeriodicInspections(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public Stream<PeriodicInspection> inYear(int year) {
		return jdbcClient.sql("""
				select vehicle_id, make, model, first_reg_year, decision
				from inspection
				where inspection_type = 'KORRALINE'
				  and inspection_month >= make_date(:year, 1, 1)
				  and inspection_month < make_date(:year + 1, 1, 1)
				  and vehicle_id is not null
				  and make is not null
				  and model is not null
				  and first_reg_year is not null
				  and decision is not null
				""")
			.param("year", year)
			.withFetchSize(1000)
			.query(PeriodicInspection.class)
			.stream();
	}

}
