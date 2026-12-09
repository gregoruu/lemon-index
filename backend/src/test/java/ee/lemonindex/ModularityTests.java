package ee.lemonindex;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;

class ModularityTests {

	@Test
	void modulesFollowTheirBoundaries() {
		ApplicationModules modules = ApplicationModules.of(LemonIndexApplication.class);
		modules.verify();
	}

}
