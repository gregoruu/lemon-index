package ee.lemonindex.inspection.file;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;

public record DownloadedFile(Path path) implements AutoCloseable {

	static DownloadedFile createEmpty() {
		try {
			Path path = Files.createTempFile("open-data-", ".csv");
			return new DownloadedFile(path);
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

	@Override
	public void close() {
		try {
			Files.deleteIfExists(path);
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

}
