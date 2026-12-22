package ee.lemonindex.inspection;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.MappingIterator;

@Service
public class FaultImportService {

	private final FaultRepository faultRepository;

	private final FaultFileReader fileReader;

	FaultImportService(FaultRepository faultRepository, FaultFileReader fileReader) {
		this.faultRepository = faultRepository;
		this.fileReader = fileReader;
	}

	@Transactional
	public long importFile(Path file) {
		faultRepository.lockAgainstOtherImports();
		faultRepository.deleteAll();
		long rows = saveFaults(file);
		checkRowsWereFound(file, rows);
		faultRepository.updateTableStatistics();
		return rows;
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
