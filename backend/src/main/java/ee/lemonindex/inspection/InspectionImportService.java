package ee.lemonindex.inspection;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class InspectionImportService {

	private final InspectionRepository inspectionRepository;

	private final InspectionFileReader fileReader;

	private final ApplicationEventPublisher eventPublisher;

	InspectionImportService(InspectionRepository inspectionRepository, InspectionFileReader fileReader,
			ApplicationEventPublisher eventPublisher) {
		this.inspectionRepository = inspectionRepository;
		this.fileReader = fileReader;
		this.eventPublisher = eventPublisher;
	}

	@Transactional
	public ImportResult importFile(Path file) {
		inspectionRepository.lockAgainstOtherImports();
		ImportResult result = saveInspections(file);
		checkRowsWereFound(file, result);
		inspectionRepository.updateTableStatistics();
		publishYearImported(result.year());
		return result;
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
					inspectionRepository.deleteYear(year);
				}
				checkSameYear(file, year, inspection);
				if (inspection.isPassengerCar()) {
					batch.add(inspection);
					rowsImported++;
				}
				if (batch.size() == batchSize) {
					inspectionRepository.saveAll(batch);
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
		inspectionRepository.saveAll(batch);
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

	private void publishYearImported(int year) {
		InspectionYearImported event = new InspectionYearImported(year);
		eventPublisher.publishEvent(event);
	}

}
