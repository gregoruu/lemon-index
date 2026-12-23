package ee.lemonindex.inspection.file;

import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

public class OpenDataServer {

	private final HttpServer server;

	private final Map<String, String> contentByTitle = new ConcurrentHashMap<>();

	private final List<String> downloadedTitles = new CopyOnWriteArrayList<>();

	private final List<String> userAgents = new CopyOnWriteArrayList<>();

	private final List<String> titlesWithABrokenAddress = new CopyOnWriteArrayList<>();

	private volatile boolean wrappedInData;

	public OpenDataServer() {
		try {
			InetSocketAddress address = new InetSocketAddress(InetAddress.getLoopbackAddress(), 0);
			server = HttpServer.create(address, 0);
		}
		catch (IOException ex) {
			throw new IllegalStateException(ex);
		}
		server.createContext("/api/datasets/test-dataset", this::answerDataset);
		server.createContext("/redirect/", this::answerRedirect);
		server.createContext("/files/", this::answerFile);
		server.createContext("/incomplete", this::answerIncompleteFile);
		server.createContext("/silent", this::answerNothing);
		server.start();
	}

	public void clear() {
		contentByTitle.clear();
		downloadedTitles.clear();
		userAgents.clear();
		titlesWithABrokenAddress.clear();
		wrappedInData = false;
	}

	public void publish(String title, String content) {
		contentByTitle.put(title, content);
	}

	public void publishAtBrokenAddress(String title) {
		contentByTitle.put(title, "");
		titlesWithABrokenAddress.add(title);
	}

	public void wrapInData() {
		wrappedInData = true;
	}

	public List<String> downloadedTitles() {
		return List.copyOf(downloadedTitles);
	}

	public void forgetDownloads() {
		downloadedTitles.clear();
	}

	public List<String> userAgents() {
		return List.copyOf(userAgents);
	}

	public String url(String path) {
		return "http://localhost:" + server.getAddress().getPort() + path;
	}

	public void stop() {
		server.stop(0);
	}

	private void answerDataset(HttpExchange exchange) throws IOException {
		List<String> distributions = new ArrayList<>();
		for (String title : new TreeMap<>(contentByTitle).keySet()) {
			String address = url("/redirect/" + title);
			if (titlesWithABrokenAddress.contains(title)) {
				address = "http://broken address/";
			}
			distributions.add("{\"titleEt\": \"" + title + "\", \"accessUrls\": [\"" + address + "\"]}");
		}
		String dataset = "{\"distributions\": [" + String.join(", ", distributions) + "]}";
		if (wrappedInData) {
			dataset = "{\"data\": " + dataset + "}";
		}
		exchange.getResponseHeaders().add("Content-Type", "application/json; charset=utf-8");
		answer(exchange, dataset);
	}

	private void answerRedirect(HttpExchange exchange) throws IOException {
		String title = lastPathPart(exchange);
		exchange.getResponseHeaders().add("Location", url("/files/" + title));
		exchange.sendResponseHeaders(302, -1);
		exchange.close();
	}

	private void answerFile(HttpExchange exchange) throws IOException {
		String title = lastPathPart(exchange);
		downloadedTitles.add(title);
		String content = contentByTitle.get(title);
		if (content == null) {
			exchange.sendResponseHeaders(404, -1);
			exchange.close();
			return;
		}
		answer(exchange, content);
	}

	private void answerIncompleteFile(HttpExchange exchange) throws IOException {
		byte[] body = "half".getBytes(StandardCharsets.UTF_8);
		exchange.sendResponseHeaders(200, body.length * 2);
		exchange.getResponseBody().write(body);
		exchange.getResponseBody().flush();
		throw new IOException("connection dropped");
	}

	private void answerNothing(HttpExchange exchange) {
	}

	private void answer(HttpExchange exchange, String content) throws IOException {
		userAgents.add(exchange.getRequestHeaders().getFirst("User-Agent"));
		byte[] body = content.getBytes(StandardCharsets.UTF_8);
		exchange.sendResponseHeaders(200, body.length);
		exchange.getResponseBody().write(body);
		exchange.close();
	}

	private static String lastPathPart(HttpExchange exchange) {
		String path = exchange.getRequestURI().getPath();
		int lastSlash = path.lastIndexOf('/');
		return path.substring(lastSlash + 1);
	}

}
