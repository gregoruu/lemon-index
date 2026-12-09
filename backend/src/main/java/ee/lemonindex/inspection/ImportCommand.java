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

	private final InspectionImporter importer;

	private final Path file;

	ImportCommand(InspectionImporter importer, @Value("${import.file}") String file) {
		this.importer = importer;
		this.file = Path.of(file);
	}

	@Override
	public void run(ApplicationArguments args) {
		long start = System.nanoTime();
		ImportResult result = importer.importFile(file);
		long millis = (System.nanoTime() - start) / 1_000_000;
		log.info("Imported {} (year {}): {} rows in file, {} saved, took {} ms", file, result.year(),
				result.rowsInFile(), result.rowsImported(), millis);
	}

}
