package ee.lemonindex.inspection.file;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

public class FileHash {

	public static String sha256(Path file) {
		MessageDigest digest = sha256Digest();
		try (InputStream input = Files.newInputStream(file);
				DigestInputStream digestInput = new DigestInputStream(input, digest)) {
			digestInput.transferTo(OutputStream.nullOutputStream());
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
		byte[] hash = digest.digest();
		return HexFormat.of().formatHex(hash);
	}

	private static MessageDigest sha256Digest() {
		try {
			return MessageDigest.getInstance("SHA-256");
		}
		catch (NoSuchAlgorithmException ex) {
			throw new IllegalStateException(ex);
		}
	}

}
