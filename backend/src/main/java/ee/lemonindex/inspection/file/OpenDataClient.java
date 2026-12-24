package ee.lemonindex.inspection.file;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.client.ClientHttpResponse;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StreamUtils;
import org.springframework.util.unit.DataSize;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

@Component
public class OpenDataClient {

	private final RestClient restClient;

	private final String datasetId;

	private final DataSize maxFileSize;

	OpenDataClient(AutomaticImportProperties properties) {
		SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
		requestFactory.setConnectTimeout(properties.connectTimeout());
		requestFactory.setReadTimeout(properties.readTimeout());
		this.restClient = RestClient.builder()
			.requestFactory(requestFactory)
			.baseUrl(properties.baseUrl())
			.defaultHeader(HttpHeaders.USER_AGENT, "open-data-import")
			.build();
		this.datasetId = properties.datasetId();
		this.maxFileSize = properties.maxFileSize();
	}

	public OpenDataFiles files() {
		JsonNode response = restClient.get()
			.uri("/datasets/{datasetId}", datasetId)
			.retrieve()
			.requiredBody(JsonNode.class);
		JsonNode dataset = response.has("data") ? response.get("data") : response;
		Map<String, String> addressesByTitle = new HashMap<>();
		for (JsonNode distribution : dataset.path("distributions")) {
			String title = distribution.path("titleEt").asString("");
			String address = distribution.path("accessUrls").path(0).asString("");
			if (!address.isEmpty()) {
				addressesByTitle.put(title, address);
			}
		}
		return new OpenDataFiles(addressesByTitle);
	}

	public DownloadedFile download(URI address) {
		DownloadedFile file = DownloadedFile.createEmpty();
		try {
			restClient.get().uri(address).exchange((request, response) -> save(address, response, file.path()));
			return file;
		}
		catch (RuntimeException ex) {
			file.close();
			throw ex;
		}
	}

	private long save(URI address, ClientHttpResponse response, Path path) throws IOException {
		HttpStatusCode status = response.getStatusCode();
		if (status.value() != 200) {
			throw new IllegalStateException(address + " answered with status " + status.value());
		}
		InputStream body = response.getBody();
		long maxBytes = maxFileSize.toBytes();
		try (OutputStream file = Files.newOutputStream(path)) {
			long savedBytes = StreamUtils.copyRange(body, file, 0, maxBytes);
			if (savedBytes > maxBytes) {
				throw new IllegalStateException(address + " is larger than " + maxFileSize);
			}
			return savedBytes;
		}
	}

}
