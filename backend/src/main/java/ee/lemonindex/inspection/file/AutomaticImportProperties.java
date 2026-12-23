package ee.lemonindex.inspection.file;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("automatic-import")
public record AutomaticImportProperties(String baseUrl, String datasetId, int firstYear, Duration connectTimeout,
		Duration readTimeout) {
}
