package ee.lemonindex.inspection.repository;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import ee.lemonindex.inspection.model.Fault;
import ee.lemonindex.inspection.model.FaultCodes;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class FaultRepository {

	private final JdbcClient jdbcClient;

	FaultRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public FaultCodes faultCodes() {
		Map<Integer, String> codesById = new HashMap<>();
		jdbcClient.sql("select id, code from fault")
			.query(resultSet -> {
				int id = resultSet.getInt("id");
				String code = resultSet.getString("code");
				codesById.put(id, code);
			});
		return new FaultCodes(codesById);
	}

	public void lockAgainstOtherImports() {
		jdbcClient.sql("lock table fault in exclusive mode").update();
	}

	public void deleteAll() {
		jdbcClient.sql("delete from fault").update();
	}

	public void saveAll(List<Fault> faults) {
		if (faults.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into fault (id, parent_id, type, code, name)
				values (:id, :parentId, :type, :code, :name)
				""").batch();
		for (Fault fault : faults) {
			batch.entry(entry -> addParameters(entry, fault));
		}
		batch.update();
	}

	public void updateTableStatistics() {
		jdbcClient.sql("analyze fault").update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, Fault fault) {
		entry.param("id", fault.id());
		entry.param("parentId", fault.parentId());
		entry.param("type", fault.type());
		entry.param("code", fault.code());
		entry.param("name", fault.name());
	}

}
