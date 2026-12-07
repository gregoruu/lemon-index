package ee.lemonindex;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class LemonIndexApplicationTests {

	@Autowired
	JdbcClient jdbcClient;

	@Test
	void contextLoads() {
	}

	@Test
	void databaseAnswersSelectOne() {
		Integer result = jdbcClient.sql("select 1").query(Integer.class).single();

		assertThat(result).isEqualTo(1);
	}

}
