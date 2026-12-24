package ee.lemonindex.inspection.file;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.util.List;
import java.util.stream.Stream;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.util.unit.DataSize;

class OpenDataClientTests {

	OpenDataServer server;

	OpenDataClient client;

	@BeforeEach
	void startServer() {
		server = new OpenDataServer();
		client = clientWithReadTimeout(Duration.ofSeconds(30));
	}

	@AfterEach
	void stopServer() {
		server.stop();
	}

	@Test
	void readsTheFileAddresses() {
		server.publish("2020", "content");

		OpenDataFiles files = client.files();

		assertThat(files.addressOf("2020")).isEqualTo(URI.create(server.url("/redirect/2020")));
	}

	@Test
	void readsTheFileAddressesInsideData() {
		server.publish("2020", "content");
		server.wrapInData();

		OpenDataFiles files = client.files();

		assertThat(files.addressOf("2020")).isEqualTo(URI.create(server.url("/redirect/2020")));
	}

	@Test
	void rejectsATitleThatTheDatasetDoesNotHave() {
		OpenDataFiles files = client.files();

		assertThatThrownBy(() -> files.addressOf("2020")).hasMessage("The open-data dataset has no file \"2020\"");
	}

	@Test
	void downloadsAFileBehindARedirect() throws IOException {
		server.publish("2020", "content");

		try (DownloadedFile file = client.download(address("/redirect/2020"))) {
			assertThat(Files.readString(file.path())).isEqualTo("content");
		}
	}

	@Test
	void deletesTheFileWhenItIsClosed() {
		server.publish("2020", "content");
		DownloadedFile file = client.download(address("/redirect/2020"));

		file.close();

		assertThat(file.path()).doesNotExist();
	}

	@Test
	void sendsAGenericUserAgent() {
		server.publish("2020", "content");

		client.files();
		client.download(address("/files/2020")).close();

		assertThat(server.userAgents()).containsExactly("open-data-import", "open-data-import");
	}

	@Test
	void failsWhenTheFileIsMissing() {
		assertThatThrownBy(() -> client.download(address("/files/2020"))).hasMessageContaining("status 404");
	}

	@Test
	void failsAndDeletesTheFileWhenTheConnectionDrops() throws IOException {
		List<Path> filesBefore = temporaryFiles();

		assertThatThrownBy(() -> client.download(address("/incomplete"))).hasMessageContaining("I/O error");

		assertThat(temporaryFiles()).containsExactlyInAnyOrderElementsOf(filesBefore);
	}

	@Test
	void downloadsAFileOfTheLargestAllowedSize() throws IOException {
		String content = "a".repeat(20);
		server.publish("2020", content);

		try (DownloadedFile file = client.download(address("/files/2020"))) {
			assertThat(Files.readString(file.path())).isEqualTo(content);
		}
	}

	@Test
	void failsAndDeletesTheFileWhenItIsTooLarge() throws IOException {
		server.publish("2020", "a".repeat(21));
		List<Path> filesBefore = temporaryFiles();

		assertThatThrownBy(() -> client.download(address("/files/2020"))).hasMessageContaining("is larger than 20B");

		assertThat(temporaryFiles()).containsExactlyInAnyOrderElementsOf(filesBefore);
	}

	@Test
	void failsWhenTheServerDoesNotAnswerInTime() {
		OpenDataClient impatientClient = clientWithReadTimeout(Duration.ofMillis(500));

		assertThatThrownBy(() -> impatientClient.download(address("/silent"))).hasMessageContaining("Read timed out");
	}

	OpenDataClient clientWithReadTimeout(Duration readTimeout) {
		AutomaticImportProperties properties = new AutomaticImportProperties(server.url("/api"), "test-dataset", 2019,
				Duration.ofSeconds(5), readTimeout, DataSize.ofBytes(20));
		return new OpenDataClient(properties);
	}

	URI address(String path) {
		return URI.create(server.url(path));
	}

	static List<Path> temporaryFiles() throws IOException {
		Path directory = Path.of(System.getProperty("java.io.tmpdir"));
		try (Stream<Path> files = Files.list(directory)) {
			return files.filter(file -> file.getFileName().toString().startsWith("open-data-")).toList();
		}
	}

}
