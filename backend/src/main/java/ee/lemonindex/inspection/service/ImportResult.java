package ee.lemonindex.inspection.service;

public record ImportResult(int year, long rowsInFile, long rowsImported) {
}
