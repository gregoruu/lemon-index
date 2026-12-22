package ee.lemonindex.inspection;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.inOrder;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.mockito.InOrder;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.DefaultApplicationArguments;

class ImportCommandTests {

	InspectionImportService inspectionImportService = mock(InspectionImportService.class);

	FaultImportService faultImportService = mock(FaultImportService.class);

	ApplicationArguments noArguments = new DefaultApplicationArguments();

	@Test
	void importsTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImportService.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService, "yv_2025.csv", "");

		command.run(noArguments);

		verify(inspectionImportService).importFile(Path.of("yv_2025.csv"));
		verify(faultImportService, never()).importFile(any());
	}

	@Test
	void importsTheFaultFile() {
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService, "", "rike.csv");

		command.run(noArguments);

		verify(faultImportService).importFile(Path.of("rike.csv"));
		verify(inspectionImportService, never()).importFile(any());
	}

	@Test
	void importsTheFaultFileBeforeTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImportService.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService, "yv_2025.csv",
				"rike.csv");

		command.run(noArguments);

		InOrder importOrder = inOrder(faultImportService, inspectionImportService);
		importOrder.verify(faultImportService).importFile(Path.of("rike.csv"));
		importOrder.verify(inspectionImportService).importFile(Path.of("yv_2025.csv"));
	}

	@Test
	void rejectsARunWithoutAFile() {
		ImportCommand command = new ImportCommand(inspectionImportService, faultImportService, "", "");

		assertThatThrownBy(() -> command.run(noArguments))
			.hasMessage("Give --import.file, --import.fault-file or both");
	}

}
