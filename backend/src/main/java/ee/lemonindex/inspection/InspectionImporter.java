package ee.lemonindex.inspection;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class InspectionImporter {

	private final JdbcClient jdbcClient;

	private final InspectionFileReader fileReader;

	private final ApplicationEventPublisher eventPublisher;

	InspectionImporter(JdbcClient jdbcClient, InspectionFileReader fileReader,
			ApplicationEventPublisher eventPublisher) {
		this.jdbcClient = jdbcClient;
		this.fileReader = fileReader;
		this.eventPublisher = eventPublisher;
	}

	@Transactional
	public ImportResult importFile(Path file) {
		lockAgainstOtherImports();
		ImportResult result = saveInspections(file);
		checkRowsWereFound(file, result);
		updateTableStatistics();
		publishYearImported(result.year());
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
		try (InputStream input = Files.newInputStream(file);
				MappingIterator<Inspection> inspections = fileReader.read(input)) {
			while (inspections.hasNext()) {
				Inspection inspection = inspections.next();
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
		catch (JacksonException ex) {
			throw new IllegalArgumentException(file + ": " + ex.getMessage(), ex);
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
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
		if (inspections.isEmpty()) {
			return;
		}
		JdbcClient.BatchSpec batch = jdbcClient.sql("""
				insert into inspection (inspection_month, inspection_type, decision, faults, vehicle_id,
				                        first_reg_year, make, model, category, body_type)
				values (:inspectionMonth, :inspectionType, :decision, :faults, :vehicleId,
				        :firstRegYear, :make, :model, :category, :bodyType)
				""").batch();
		for (Inspection inspection : inspections) {
			batch.entry(entry -> addParameters(entry, inspection));
		}
		batch.update();
	}

	private void addParameters(JdbcClient.BatchEntry entry, Inspection inspection) {
		LocalDate firstDayOfMonth = inspection.inspectionMonth().atDay(1);
		entry.param("inspectionMonth", firstDayOfMonth);
		entry.param("inspectionType", inspection.inspectionType());
		entry.param("decision", inspection.decision());
		entry.param("faults", inspection.faults());
		entry.param("vehicleId", inspection.vehicleId());
		entry.param("firstRegYear", inspection.firstRegYear());
		entry.param("make", inspection.make());
		entry.param("model", inspection.model());
		entry.param("category", inspection.category());
		entry.param("bodyType", inspection.bodyType());
	}

	private void updateTableStatistics() {
		jdbcClient.sql("analyze inspection").update();
	}

	private void publishYearImported(int year) {
		InspectionYearImported event = new InspectionYearImported(year);
		eventPublisher.publishEvent(event);
	}

}
