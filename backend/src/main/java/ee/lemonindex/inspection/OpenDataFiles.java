package ee.lemonindex.inspection;

import java.net.URI;
import java.util.Map;

class OpenDataFiles {

	private final Map<String, URI> addressesByTitle;

	OpenDataFiles(Map<String, URI> addressesByTitle) {
		this.addressesByTitle = addressesByTitle;
	}

	URI addressOf(String title) {
		URI address = addressesByTitle.get(title);
		if (address == null) {
			throw new IllegalStateException("The open-data dataset has no file \"" + title + "\"");
		}
		return address;
	}

}
