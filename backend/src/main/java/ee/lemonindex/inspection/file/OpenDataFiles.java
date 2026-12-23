package ee.lemonindex.inspection.file;

import java.net.URI;
import java.util.Map;

public class OpenDataFiles {

	private final Map<String, String> addressesByTitle;

	OpenDataFiles(Map<String, String> addressesByTitle) {
		this.addressesByTitle = addressesByTitle;
	}

	public URI addressOf(String title) {
		String address = addressesByTitle.get(title);
		if (address == null) {
			throw new IllegalStateException("The open-data dataset has no file \"" + title + "\"");
		}
		return URI.create(address);
	}

}
