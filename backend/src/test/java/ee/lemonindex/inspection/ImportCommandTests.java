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

	InspectionImporter inspectionImporter = mock(InspectionImporter.class);

	FaultImporter faultImporter = mock(FaultImporter.class);

	ApplicationArguments noArguments = new DefaultApplicationArguments();

	@Test
	void importsTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImporter.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImporter, faultImporter, "yv_2025.csv", "");

		command.run(noArguments);

		verify(inspectionImporter).importFile(Path.of("yv_2025.csv"));
		verify(faultImporter, never()).importFile(any());
	}

	@Test
	void importsTheFaultFile() {
		ImportCommand command = new ImportCommand(inspectionImporter, faultImporter, "", "rike.csv");

		command.run(noArguments);

		verify(faultImporter).importFile(Path.of("rike.csv"));
		verify(inspectionImporter, never()).importFile(any());
	}

	@Test
	void importsTheFaultFileBeforeTheYearlyFile() {
		ImportResult result = new ImportResult(2025, 10, 8);
		given(inspectionImporter.importFile(Path.of("yv_2025.csv"))).willReturn(result);
		ImportCommand command = new ImportCommand(inspectionImporter, faultImporter, "yv_2025.csv", "rike.csv");

		command.run(noArguments);

		InOrder importOrder = inOrder(faultImporter, inspectionImporter);
		importOrder.verify(faultImporter).importFile(Path.of("rike.csv"));
		importOrder.verify(inspectionImporter).importFile(Path.of("yv_2025.csv"));
	}

	@Test
	void rejectsARunWithoutAFile() {
		ImportCommand command = new ImportCommand(inspectionImporter, faultImporter, "", "");

		assertThatThrownBy(() -> command.run(noArguments))
			.hasMessage("Give --import.file, --import.fault-file or both");
	}

}
