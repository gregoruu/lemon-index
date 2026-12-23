package ee.lemonindex.inspection.job;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.nio.file.Path;
import java.time.Year;
import java.time.ZoneOffset;

import ee.lemonindex.inspection.service.AutomaticImportService;
import ee.lemonindex.inspection.service.FaultImportService;
import ee.lemonindex.inspection.service.ImportResult;
import ee.lemonindex.inspection.service.InspectionImportService;
import org.junit.jupiter.api.Test;
import org.mockito.InOrder;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.DefaultApplicationArguments;

class ImportCommandTests {

	InspectionImportService inspectionImportService = mock(InspectionImportService.class);

	FaultImportService faultImportService = mock(FaultImportService.class);

	AutomaticImportService automaticImportService = mock(AutomaticImportService.class);

	ApplicationArguments noArguments = new DefaultApplicationArguments();

	@Test
	void importsTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImportService.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "yv_2025.csv", "");

		command.run(noArguments);

		verify(inspectionImportService).importFile(Path.of("yv_2025.csv"));
		verify(faultImportService, never()).importFile(any());
	}

	@Test
	void importsTheFaultFile() {
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "", "rike.csv");

		command.run(noArguments);

		verify(faultImportService).importFile(Path.of("rike.csv"));
		verify(inspectionImportService, never()).importFile(any());
	}

	@Test
	void importsTheFaultFileBeforeTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImportService.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "yv_2025.csv", "rike.csv");

		command.run(noArguments);

		InOrder importOrder = inOrder(faultImportService, inspectionImportService);
		importOrder.verify(faultImportService).importFile(Path.of("rike.csv"));
		importOrder.verify(inspectionImportService).importFile(Path.of("yv_2025.csv"));
	}

	@Test
	void runsTheAutomaticImportWithoutAFile() {
		int currentYear = Year.now(ZoneOffset.UTC).getValue();
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "", "");

		command.run(noArguments);

		verify(automaticImportService).importNewFiles(currentYear);
	}

	@Test
	void doesNotRunTheAutomaticImportWithAFile() {
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "", "rike.csv");

		command.run(noArguments);

		verify(automaticImportService, never()).importNewFiles(anyInt());
	}

	@Test
	void failsWhenTheAutomaticImportFails() {
		willThrow(new IllegalStateException("Import failed for years [2020]")).given(automaticImportService)
			.importNewFiles(anyInt());
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService,
				automaticImportService, "", "");

		assertThatThrownBy(() -> command.run(noArguments)).hasMessage("Import failed for years [2020]");
	}

}
