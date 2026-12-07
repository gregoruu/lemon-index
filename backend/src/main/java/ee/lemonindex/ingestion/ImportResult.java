package ee.lemonindex.ingestion;

public record ImportResult(int year, long rowsInFile, long rowsImported) {
}
