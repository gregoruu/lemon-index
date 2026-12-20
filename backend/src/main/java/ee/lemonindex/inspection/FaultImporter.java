package ee.lemonindex.inspection;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class FaultImporter {

	private final JdbcClient jdbcClient;

	private final FaultFileReader fileReader;

	FaultImporter(JdbcClient jdbcClient, FaultFileReader fileReader) {
		this.jdbcClient = jdbcClient;
		this.fileReader = fileReader;
	}

	@Transactional
	public long importFile(Path file) {
		lockAgainstOtherImports();
		deleteAllFaults();
		long rows = saveFaults(file);
		checkRowsWereFound(file, rows);
		updateTableStatistics();
		return rows;
	}

	private void lockAgainstOtherImports() {
		jdbcClient.sql("lock table fault in exclusive mode").update();
	}

	private void deleteAllFaults() {
		jdbcClient.sql("delete from fault").update();
	}

	private long saveFaults(Path file) {
		int batchSize = 1000;
		List<Fault> batch = new ArrayList<>();
		long rows = 0;
		try (InputStream input = Files.newInputStream(file);
				MappingIterator<Fault> faults = fileReader.read(input)) {
			while (faults.hasNext()) {
				Fault fault = faults.next();
				batch.add(fault);
				rows++;
				if (batch.size() == batchSize) {
					insert(batch);
					batch.clear();
				}
			}
		}
		catch (JacksonException ex) {
			throw new IllegalArgumentException(file + ": " + ex.getMessage(), ex);
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
		insert(batch);
		return rows;
	}

	private void checkRowsWereFound(Path file, long rows) {
		if (rows == 0) {
			throw new IllegalArgumentException(file + " has no rows");
		}
	}

	private void insert(List<Fault> faults) {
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

	private void addParameters(JdbcClient.BatchEntry entry, Fault fault) {
		entry.param("id", fault.id());
		entry.param("parentId", fault.parentId());
		entry.param("type", fault.type());
		entry.param("code", fault.code());
		entry.param("name", fault.name());
	}

	private void updateTableStatistics() {
		jdbcClient.sql("analyze fault").update();
	}

}
