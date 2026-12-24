package ee.lemonindex.inspection.file;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;

@ConfigurationProperties("automatic-import")
public record AutomaticImportProperties(String baseUrl, String datasetId, int firstYear, Duration connectTimeout,
		Duration readTimeout, DataSize maxFileSize) {
}
