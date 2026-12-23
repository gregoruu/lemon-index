package ee.lemonindex.inspection.job;

import java.nio.file.Path;
import java.time.Year;
import java.time.ZoneOffset;

import ee.lemonindex.inspection.service.AutomaticImportService;
import ee.lemonindex.inspection.service.FaultImportService;
import ee.lemonindex.inspection.service.ImportResult;
import ee.lemonindex.inspection.service.InspectionImportService;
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

	private final InspectionImportService inspectionImportService;

	private final FaultImportService faultImportService;

	private final AutomaticImportService automaticImportService;

	private final String file;

	private final String faultFile;

	ImportCommand(InspectionImportService inspectionImportService, FaultImportService faultImportService,
			AutomaticImportService automaticImportService, @Value("${import.file:}") String file,
			@Value("${import.fault-file:}") String faultFile) {
		this.inspectionImportService = inspectionImportService;
		this.faultImportService = faultImportService;
		this.automaticImportService = automaticImportService;
		this.file = file;
		this.faultFile = faultFile;
	}

	@Override
	public void run(ApplicationArguments args) {
		if (file.isEmpty() && faultFile.isEmpty()) {
			importNewFiles();
			return;
		}
		if (!faultFile.isEmpty()) {
			importFaults(Path.of(faultFile));
		}
		if (!file.isEmpty()) {
			importInspections(Path.of(file));
		}
	}

	private void importNewFiles() {
		Year currentYear = Year.now(ZoneOffset.UTC);
		automaticImportService.importNewFiles(currentYear.getValue());
	}

	private void importFaults(Path faultPath) {
		long start = System.nanoTime();
		long rows = faultImportService.importFile(faultPath);
		long millis = (System.nanoTime() - start) / 1_000_000;
		log.info("Imported {}: {} faults, took {} ms", faultPath, rows, millis);
	}

	private void importInspections(Path path) {
		long start = System.nanoTime();
		ImportResult result = inspectionImportService.importFile(path);
		long millis = (System.nanoTime() - start) / 1_000_000;
		log.info("Imported {} (year {}): {} rows in file, {} saved, took {} ms", path, result.year(),
				result.rowsInFile(), result.rowsImported(), millis);
	}

}
