package ee.lemonindex.inspection.service;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.inspection.file.FaultFileReader;
import ee.lemonindex.inspection.file.FileHash;
import ee.lemonindex.inspection.model.Fault;
import ee.lemonindex.inspection.model.InspectionYearImported;
import ee.lemonindex.inspection.repository.FaultRepository;
import ee.lemonindex.inspection.repository.ImportedFileRepository;
import ee.lemonindex.inspection.repository.InspectionRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class FaultImportService {

	private final FaultRepository faultRepository;

	private final FaultFileReader fileReader;

	private final InspectionRepository inspectionRepository;

	private final ImportedFileRepository importedFileRepository;

	private final ApplicationEventPublisher eventPublisher;

	FaultImportService(FaultRepository faultRepository, FaultFileReader fileReader,
			InspectionRepository inspectionRepository, ImportedFileRepository importedFileRepository,
			ApplicationEventPublisher eventPublisher) {
		this.faultRepository = faultRepository;
		this.fileReader = fileReader;
		this.inspectionRepository = inspectionRepository;
		this.importedFileRepository = importedFileRepository;
		this.eventPublisher = eventPublisher;
	}

	@Transactional
	public long importFile(Path file) {
		faultRepository.lockAgainstOtherImports();
		String sha256 = FileHash.sha256(file);
		return replaceFaults(file, sha256);
	}

	@Transactional
	public Optional<Long> importFileIfChanged(Path file) {
		faultRepository.lockAgainstOtherImports();
		String sha256 = FileHash.sha256(file);
		if (importedFileRepository.isImported("rike.csv", sha256)) {
			return Optional.empty();
		}
		long rows = replaceFaults(file, sha256);
		return Optional.of(rows);
	}

	private long replaceFaults(Path file, String sha256) {
		faultRepository.deleteAll();
		long rows = saveFaults(file);
		checkRowsWereFound(file, rows);
		faultRepository.updateTableStatistics();
		recountImportedYears();
		importedFileRepository.save("rike.csv", sha256);
		return rows;
	}

	private void recountImportedYears() {
		inspectionRepository.lockAgainstOtherImports();
		List<Integer> years = inspectionRepository.importedYears();
		for (int year : years) {
			InspectionYearImported event = new InspectionYearImported(year);
			eventPublisher.publishEvent(event);
		}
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
					faultRepository.saveAll(batch);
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
		faultRepository.saveAll(batch);
		return rows;
	}

	private void checkRowsWereFound(Path file, long rows) {
		if (rows == 0) {
			throw new IllegalArgumentException(file + " has no rows");
		}
	}

}
