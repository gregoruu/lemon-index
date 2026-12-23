package ee.lemonindex.inspection.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.inspection.file.FileHash;
import ee.lemonindex.inspection.file.InspectionFileReader;
import ee.lemonindex.inspection.model.Inspection;
import ee.lemonindex.inspection.model.InspectionYearImported;
import ee.lemonindex.inspection.repository.ImportedFileRepository;
import ee.lemonindex.inspection.repository.InspectionRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class InspectionImportService {

	private final InspectionRepository inspectionRepository;

	private final InspectionFileReader fileReader;

	private final ImportedFileRepository importedFileRepository;

	private final ApplicationEventPublisher eventPublisher;

	InspectionImportService(InspectionRepository inspectionRepository, InspectionFileReader fileReader,
			ImportedFileRepository importedFileRepository, ApplicationEventPublisher eventPublisher) {
		this.inspectionRepository = inspectionRepository;
		this.fileReader = fileReader;
		this.importedFileRepository = importedFileRepository;
		this.eventPublisher = eventPublisher;
	}

	@Transactional
	public ImportResult importFile(Path file) {
		inspectionRepository.lockAgainstOtherImports();
		String sha256 = FileHash.sha256(file);
		return replaceYear(file, sha256);
	}

	@Transactional
	public Optional<ImportResult> importYearIfChanged(int year, Path file) {
		inspectionRepository.lockAgainstOtherImports();
		String sha256 = FileHash.sha256(file);
		String name = String.valueOf(year);
		if (importedFileRepository.isImported(name, sha256)) {
			return Optional.empty();
		}
		ImportResult result = replaceYear(file, sha256);
		checkExpectedYear(year, result.year());
		return Optional.of(result);
	}

	public boolean hasDecember(int year, Path file) {
		try (InputStream input = Files.newInputStream(file);
				MappingIterator<Inspection> inspections = fileReader.read(input)) {
			while (inspections.hasNext()) {
				Inspection inspection = inspections.next();
				checkExpectedYear(year, inspection.year());
				if (inspection.isInDecember()) {
					return true;
				}
			}
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
		return false;
	}

	private ImportResult replaceYear(Path file, String sha256) {
		ImportResult result = saveInspections(file);
		checkRowsWereFound(file, result);
		inspectionRepository.updateTableStatistics();
		publishYearImported(result.year());
		String name = String.valueOf(result.year());
		importedFileRepository.save(name, sha256);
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

	private void checkExpectedYear(int expectedYear, int actualYear) {
		if (actualYear != expectedYear) {
			throw new IllegalArgumentException(
					"The file of year " + expectedYear + " has inspections of year " + actualYear);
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
