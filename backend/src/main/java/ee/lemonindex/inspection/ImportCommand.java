package ee.lemonindex.inspection;

import java.nio.file.Path;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Component
@Profile("import")
class ImportCommand implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(ImportCommand.class);

	private final InspectionImporter inspectionImporter;

	private final FaultImporter faultImporter;

	private final String file;

	private final String faultFile;

	ImportCommand(InspectionImporter inspectionImporter, FaultImporter faultImporter,
			@Value("${import.file:}") String file, @Value("${import.fault-file:}") String faultFile) {
		this.inspectionImporter = inspectionImporter;
		this.faultImporter = faultImporter;
		this.file = file;
		this.faultFile = faultFile;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (file.isEmpty() && faultFile.isEmpty()) {
			throw new IllegalArgumentException("Give --import.file, --import.fault-file or both");
		}
		if (!faultFile.isEmpty()) {
			importFaults(Path.of(faultFile));
		}
		if (!file.isEmpty()) {
			importInspections(Path.of(file));
		}
	}

	private void importFaults(Path faultPath) {
		long start = System.nanoTime();
		long rows = faultImporter.importFile(faultPath);
		long millis = (System.nanoTime() - start) / 1_000_000;
		log.info("Imported {}: {} faults, took {} ms", faultPath, rows, millis);
	}

	private void importInspections(Path path) {
		long start = System.nanoTime();
		ImportResult result = inspectionImporter.importFile(path);
		long millis = (System.nanoTime() - start) / 1_000_000;
		log.info("Imported {} (year {}): {} rows in file, {} saved, took {} ms", path, result.year(),
				result.rowsInFile(), result.rowsImported(), millis);
	}

}
