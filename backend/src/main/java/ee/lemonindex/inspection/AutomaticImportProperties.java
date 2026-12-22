package ee.lemonindex.inspection;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("automatic-import")
record AutomaticImportProperties(String baseUrl, String datasetId, int firstYear, Duration connectTimeout,
		Duration readTimeout) {
}
