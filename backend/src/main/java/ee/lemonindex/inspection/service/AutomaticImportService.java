package ee.lemonindex.inspection.service;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import ee.lemonindex.inspection.file.AutomaticImportProperties;
import ee.lemonindex.inspection.file.DownloadedFile;
import ee.lemonindex.inspection.file.OpenDataClient;
import ee.lemonindex.inspection.file.OpenDataFiles;
import ee.lemonindex.inspection.repository.ImportedFileRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class AutomaticImportService {

	private static final Logger log = LoggerFactory.getLogger(AutomaticImportService.class);

	private final OpenDataClient openDataClient;

	private final FaultImportService faultImportService;

	private final InspectionImportService inspectionImportService;

	private final ImportedFileRepository importedFileRepository;

	private final int firstYear;

	AutomaticImportService(OpenDataClient openDataClient, FaultImportService faultImportService,
			InspectionImportService inspectionImportService, ImportedFileRepository importedFileRepository,
			AutomaticImportProperties properties) {
		this.openDataClient = openDataClient;
		this.faultImportService = faultImportService;
		this.inspectionImportService = inspectionImportService;
		this.importedFileRepository = importedFileRepository;
		this.firstYear = properties.firstYear();
	}

	public void importNewFiles(int currentYear) {
		OpenDataFiles files = openDataClient.files();
		importFaults(files);
		List<Integer> years = yearsToDownload(currentYear);
		List<Integer> failedYears = importYears(years, files, currentYear);
		if (!failedYears.isEmpty()) {
			throw new IllegalStateException("Import failed for years " + failedYears);
		}
	}

	private void importFaults(OpenDataFiles files) {
		URI address = files.addressOf("rike.csv");
		try (DownloadedFile file = openDataClient.download(address)) {
			Optional<Long> rows = faultImportService.importFileIfChanged(file.path());
			if (rows.isPresent()) {
				log.info("Imported rike.csv: {} faults", rows.get());
			}
			else {
				log.info("rike.csv has not changed");
			}
		}
	}

	private List<Integer> yearsToDownload(int currentYear) {
		int lastYear = currentYear - 1;
		List<Integer> years = new ArrayList<>();
		for (int year = firstYear; year <= lastYear; year++) {
			String name = String.valueOf(year);
			if (year == lastYear || !importedFileRepository.isImported(name)) {
				years.add(year);
			}
		}
		return years;
	}

	private List<Integer> importYears(List<Integer> years, OpenDataFiles files, int currentYear) {
		List<Integer> failedYears = new ArrayList<>();
		for (int year : years) {
			try {
				importYear(year, files, currentYear);
			}
			catch (RuntimeException ex) {
				log.error("Import of year {} failed", year, ex);
				failedYears.add(year);
			}
		}
		return failedYears;
	}

	private void importYear(int year, OpenDataFiles files, int currentYear) {
		String title = String.valueOf(year);
		URI address = files.addressOf(title);
		try (DownloadedFile file = openDataClient.download(address)) {
			if (!inspectionImportService.hasDecember(year, file.path())) {
				checkIsLastYear(year, currentYear);
				log.info("Year {} has no December inspections yet, not imported", year);
				return;
			}
			Optional<ImportResult> result = inspectionImportService.importYearIfChanged(year, file.path());
			if (result.isPresent()) {
				logImported(result.get());
			}
			else {
				log.info("Year {} has not changed", year);
			}
		}
	}

	private void checkIsLastYear(int year, int currentYear) {
		int lastYear = currentYear - 1;
		if (year != lastYear) {
			throw new IllegalStateException("The file of year " + year + " has no December inspections");
		}
	}

	private void logImported(ImportResult result) {
		log.info("Imported year {}: {} rows in file, {} saved", result.year(), result.rowsInFile(),
				result.rowsImported());
	}

}
