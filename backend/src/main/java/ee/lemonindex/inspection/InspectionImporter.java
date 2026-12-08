package ee.lemonindex.inspection;

import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InspectionImporter {

	private final JdbcClient jdbcClient;

	InspectionImporter(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	@Transactional
	public ImportResult importFile(Path file) {
		lockAgainstOtherImports();
		ImportResult result = saveInspections(file);
		checkRowsWereFound(file, result);
		updateTableStatistics();
		return result;
	}

	private void lockAgainstOtherImports() {
		jdbcClient.sql("lock table inspection in exclusive mode").update();
	}

	private ImportResult saveInspections(Path file) {
		int batchSize = 1000;
		List<Inspection> batch = new ArrayList<>();
		int year = 0;
		long rowsInFile = 0;
		long rowsImported = 0;
		try (InspectionFileReader reader = new InspectionFileReader(file)) {
			while (reader.hasNext()) {
				Inspection inspection = reader.next();
				rowsInFile++;
				boolean isFirstRow = rowsInFile == 1;
				if (isFirstRow) {
					year = inspection.year();
					deleteYear(year);
				}
				checkSameYear(file, year, inspection);
				if (inspection.isPassengerCar()) {
					batch.add(inspection);
					rowsImported++;
				}
				if (batch.size() == batchSize) {
					insert(batch);
					batch.clear();
				}
			}
		}
		insert(batch);
		return new ImportResult(year, rowsInFile, rowsImported);
	}

	private void checkSameYear(Path file, int fileYear, Inspection inspection) {
		int rowYear = inspection.year();
		if (rowYear != fileYear) {
			throw new IllegalArgumentException(file + " has rows from years " + fileYear + " and " + rowYear);
		}
	}

	private void checkRowsWereFound(Path file, ImportResult result) {
		if (result.rowsInFile() == 0) {
			throw new IllegalArgumentException(file + " has no rows");
		}
		if (result.rowsImported() == 0) {
			throw new IllegalArgumentException(file + " has no M1 or M1G rows");
		}
	}

	private void deleteYear(int year) {
		jdbcClient.sql("""
				delete from inspection
				where inspection_month >= make_date(:year, 1, 1)
				  and inspection_month < make_date(:year + 1, 1, 1)
				""")
			.param("year", year)
			.update();
	}

	private void insert(List<Inspection> inspections) {
		jdbcClient.sql("""
				insert into inspection (inspection_month, inspection_type, decision, faults, vehicle_id,
				                        first_reg_year, make, model, category, body_type)
				values (:month, :inspectionType, :decision, :faults, :vehicleId,
				        :firstRegYear, :make, :model, :category, :bodyType)
				""")
			.batch()
			.entries(inspections)
			.update();
	}

	private void updateTableStatistics() {
		jdbcClient.sql("analyze inspection").update();
	}

}
