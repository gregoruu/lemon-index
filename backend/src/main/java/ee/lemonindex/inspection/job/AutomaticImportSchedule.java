package ee.lemonindex.inspection.job;

import java.time.Year;
import java.time.ZoneOffset;

import ee.lemonindex.inspection.service.AutomaticImportService;
import org.springframework.context.annotation.Profile;
import org.springframework.resilience.annotation.Retryable;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@Profile("!import")
class AutomaticImportSchedule {

	private final AutomaticImportService automaticImportService;

	AutomaticImportSchedule(AutomaticImportService automaticImportService) {
		this.automaticImportService = automaticImportService;
	}

	@Scheduled(cron = "${automatic-import.cron}", zone = "Europe/Tallinn")
	@Retryable(maxRetries = 3, delayString = "${automatic-import.retry-delay}")
	void importNewFiles() {
		Year currentYear = Year.now(ZoneOffset.UTC);
		automaticImportService.importNewFiles(currentYear.getValue());
	}

}
