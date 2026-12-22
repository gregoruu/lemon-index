package ee.lemonindex;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LemonIndexApplication {

	public static void main(String[] args) {
		SpringApplication.run(LemonIndexApplication.class, args);
	}

}
