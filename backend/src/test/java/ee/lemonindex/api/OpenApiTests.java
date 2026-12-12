package ee.lemonindex.api;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import ee.lemonindex.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.FileSystemResource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class OpenApiTests {

	@Autowired
	MockMvcTester mvc;

	@Test
	void documentMatchesTheFrontendCopy() throws IOException {
		MvcTestResult result = mvc.get().uri("/v3/api-docs").exchange();
		byte[] document = result.getResponse().getContentAsByteArray();
		Path backendCopy = Path.of("target/openapi.json");
		Files.write(backendCopy, document);

		FileSystemResource frontendCopy = new FileSystemResource("../frontend/openapi.json");
		assertThat(result).hasStatusOk();
		assertThat(result).bodyJson()
			.as("The API changed. Copy backend/target/openapi.json to frontend/openapi.json and run npm run generate:api in frontend.")
			.isStrictlyEqualTo(frontendCopy);
	}

}
