package ee.lemonindex;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
@Import(TestcontainersConfiguration.class)
class LemonIndexApplicationTests {

	@Autowired
	JdbcClient jdbcClient;

	@Autowired
	RestTestClient restTestClient;

	@Test
	void contextLoads() {
	}

	@Test
	void databaseAnswersSelectOne() {
		Integer result = jdbcClient.sql("select 1").query(Integer.class).single();

		assertThat(result).isEqualTo(1);
	}

	@Test
	void healthEndpointReportsUp() {
		restTestClient.get()
			.uri("/actuator/health")
			.exchange()
			.expectStatus()
			.isOk()
			.expectBody()
			.json("""
					{"status":"UP"}
					""", JsonCompareMode.STRICT);
	}

}
