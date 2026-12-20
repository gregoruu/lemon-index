package ee.lemonindex.inspection;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
		FaultCodes faultCodes = faultCodes();
		Stream<PeriodicInspectionRow> rows = rowsInYear(year);
		return rows.map(row -> periodicInspection(row, faultCodes));
	}

	private FaultCodes faultCodes() {
		Map<Integer, String> codesById = new HashMap<>();
		jdbcClient.sql("select id, code from fault")
			.query(resultSet -> {
				int id = resultSet.getInt("id");
				String code = resultSet.getString("code");
				codesById.put(id, code);
			});
		return new FaultCodes(codesById);
	}

	private Stream<PeriodicInspectionRow> rowsInYear(int year) {
		return jdbcClient.sql("""
				select vehicle_id, make, model, first_reg_year, decision, faults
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
			.query(PeriodicInspectionRow.class)
			.stream();
	}

	private PeriodicInspection periodicInspection(PeriodicInspectionRow row, FaultCodes faultCodes) {
		List<FaultCode> majorFaults = majorFaults(row.faults(), faultCodes);
		return new PeriodicInspection(row.vehicleId(), row.make(), row.model(), row.firstRegYear(), row.decision(),
				majorFaults);
	}

	private List<FaultCode> majorFaults(String faults, FaultCodes faultCodes) {
		List<FaultToken> tokens = FaultToken.parseAll(faults);
		List<FaultCode> majorFaults = new ArrayList<>();
		for (FaultToken token : tokens) {
			FaultCode code = faultCodes.codeOf(token.faultId());
			if (token.isMajorOrDangerous()) {
				majorFaults.add(code);
			}
		}
		return majorFaults;
	}

}
