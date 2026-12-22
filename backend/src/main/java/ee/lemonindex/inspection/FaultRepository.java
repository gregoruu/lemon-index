package ee.lemonindex.inspection;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
class FaultRepository {

	private final JdbcClient jdbcClient;

	FaultRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	FaultCodes faultCodes() {
		Map<Integer, String> codesById = new HashMap<>();
		jdbcClient.sql("select id, code from fault")
			.query(resultSet -> {
				int id = resultSet.getInt("id");
				String code = resultSet.getString("code");
				codesById.put(id, code);
			});
		return new FaultCodes(codesById);
	}

	void lockAgainstOtherImports() {
		jdbcClient.sql("lock table fault in exclusive mode").update();
	}

	void deleteAll() {
		jdbcClient.sql("delete from fault").update();
	}

	void saveAll(List<Fault> faults) {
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

	void updateTableStatistics() {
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
