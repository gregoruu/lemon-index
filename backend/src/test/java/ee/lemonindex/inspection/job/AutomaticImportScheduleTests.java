package ee.lemonindex.inspection.job;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

import java.time.LocalDateTime;

import ee.lemonindex.TestcontainersConfiguration;
import ee.lemonindex.inspection.service.AutomaticImportService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.scheduling.config.CronTask;
import org.springframework.scheduling.config.ScheduledTask;
import org.springframework.scheduling.config.ScheduledTaskHolder;
import org.springframework.scheduling.support.CronExpression;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest(properties = "automatic-import.retry-delay=1ms")
@Import(TestcontainersConfiguration.class)
class AutomaticImportScheduleTests {

	@Autowired
	AutomaticImportSchedule schedule;

	@Autowired
	ScheduledTaskHolder scheduledTasks;

	@Value("${automatic-import.cron}")
	String cron;

	@MockitoBean
	AutomaticImportService automaticImportService;

	@Test
	void runsOnTheTenthOfEachMonth() {
		CronExpression expression = CronExpression.parse(cron);
		LocalDateTime decemberRun = LocalDateTime.of(2026, 12, 10, 4, 0);

		LocalDateTime nextRun = expression.next(decemberRun);

		assertThat(nextRun).isEqualTo(LocalDateTime.of(2027, 1, 10, 4, 0));
	}

	@Test
	void isScheduledWhenTheApplicationRuns() {
		assertThat(scheduledTasks.getScheduledTasks()).hasSize(1);
		ScheduledTask scheduledTask = scheduledTasks.getScheduledTasks().iterator().next();
		CronTask cronTask = (CronTask) scheduledTask.getTask();

		assertThat(cronTask.getExpression()).isEqualTo(cron);
	}

	@Test
	void triesAgainAfterAFailure() {
		IllegalStateException failure = new IllegalStateException("The open-data API is down");
		willThrow(failure).willDoNothing().given(automaticImportService).importNewFiles(anyInt());

		schedule.importNewFiles();

		verify(automaticImportService, times(2)).importNewFiles(anyInt());
	}

	@Test
	void givesUpAfterThreeRetries() {
		IllegalStateException failure = new IllegalStateException("The open-data API is down");
		willThrow(failure).given(automaticImportService).importNewFiles(anyInt());

		assertThatThrownBy(() -> schedule.importNewFiles()).hasMessageContaining("The open-data API is down");

		verify(automaticImportService, times(4)).importNewFiles(anyInt());
	}

}
