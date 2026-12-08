package ee.lemonindex.ingestion;

import static ee.lemonindex.ingestion.FileColumn.ESMANE_REG_AASTA;
import static ee.lemonindex.ingestion.FileColumn.KATEGOORIA;
import static ee.lemonindex.ingestion.FileColumn.KERETYYP;
import static ee.lemonindex.ingestion.FileColumn.MARK;
import static ee.lemonindex.ingestion.FileColumn.MUDEL;
import static ee.lemonindex.ingestion.FileColumn.RIKKED;
import static ee.lemonindex.ingestion.FileColumn.SOIDUK_ID;
import static ee.lemonindex.ingestion.FileColumn.YLEVAATUSLIIK;
import static ee.lemonindex.ingestion.FileColumn.YLEVAATUSOTSUS;
import static ee.lemonindex.ingestion.FileColumn.YV_KUUPAEV;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.charset.MalformedInputException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;

import org.apache.commons.csv.CSVException;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

class InspectionFileReader implements AutoCloseable, Iterable<Inspection> {

	private final Path file;

	private final BufferedReader reader;

	private final CSVParser parser;

	InspectionFileReader(Path file) {
		this.file = file;
		this.reader = openAsUtf8();
		try {
			this.parser = createParser();
			checkHeader();
		}
		catch (RuntimeException ex) {
			close();
			throw ex;
		}
	}

	@Override
	public Iterator<Inspection> iterator() {
		Iterator<CSVRecord> rows = parser.iterator();
		return new Iterator<>() {

			@Override
			public boolean hasNext() {
				try {
					return rows.hasNext();
				}
				catch (UncheckedIOException ex) {
					throw readFailure(ex.getCause());
				}
			}

			@Override
			public Inspection next() {
				if (!hasNext()) {
					throw new NoSuchElementException();
				}
				CSVRecord row = rows.next();
				return toInspection(row);
			}

		};
	}

	@Override
	public void close() {
		try {
			reader.close();
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

	private BufferedReader openAsUtf8() {
		try {
			return Files.newBufferedReader(file, StandardCharsets.UTF_8);
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

	private CSVParser createParser() {
		CSVFormat format = CSVFormat.RFC4180.builder().setHeader().get();
		try {
			return format.parse(reader);
		}
		catch (IOException ex) {
			throw readFailure(ex);
		}
	}

	private void checkHeader() {
		List<String> expectedHeader = new ArrayList<>();
		for (FileColumn column : FileColumn.values()) {
			expectedHeader.add(column.name());
		}
		List<String> header = parser.getHeaderNames();
		if (!header.equals(expectedHeader)) {
			throw new IllegalArgumentException(file + ": unexpected header " + header);
		}
	}

	private Inspection toInspection(CSVRecord row) {
		checkValueCount(row);
		checkMonthIsPresent(row);
		try {
			LocalDate month = parseMonth(row.get(YV_KUUPAEV));
			String inspectionType = emptyToNull(row.get(YLEVAATUSLIIK));
			String decision = emptyToNull(row.get(YLEVAATUSOTSUS));
			String faults = emptyToNull(row.get(RIKKED));
			Integer vehicleId = parseInteger(row.get(SOIDUK_ID));
			Short firstRegYear = parseShort(row.get(ESMANE_REG_AASTA));
			String make = emptyToNull(row.get(MARK));
			String model = emptyToNull(row.get(MUDEL));
			String category = emptyToNull(row.get(KATEGOORIA));
			String bodyType = emptyToNull(row.get(KERETYYP));
			return new Inspection(month, inspectionType, decision, faults, vehicleId, firstRegYear, make, model,
					category, bodyType);
		}
		catch (DateTimeParseException | NumberFormatException ex) {
			String message = location(row) + ": " + ex.getMessage();
			throw new IllegalArgumentException(message, ex);
		}
	}

	private void checkValueCount(CSVRecord row) {
		int expectedCount = FileColumn.values().length;
		int count = row.size();
		if (count != expectedCount) {
			String message = location(row) + ": expected " + expectedCount + " values, found " + count;
			throw new IllegalArgumentException(message);
		}
	}

	private void checkMonthIsPresent(CSVRecord row) {
		String month = row.get(YV_KUUPAEV);
		if (month.isEmpty()) {
			throw new IllegalArgumentException(location(row) + ": no YV_KUUPAEV");
		}
	}

	private String location(CSVRecord row) {
		long lineNumber = row.getRecordNumber() + 1;
		return file + " line " + lineNumber;
	}

	private LocalDate parseMonth(String value) {
		YearMonth yearMonth = YearMonth.parse(value);
		return yearMonth.atDay(1);
	}

	private Integer parseInteger(String value) {
		if (value.isEmpty()) {
			return null;
		}
		return Integer.valueOf(value);
	}

	private Short parseShort(String value) {
		if (value.isEmpty()) {
			return null;
		}
		return Short.valueOf(value);
	}

	private String emptyToNull(String value) {
		if (value.isEmpty()) {
			return null;
		}
		return value;
	}

	private RuntimeException readFailure(IOException ex) {
		if (ex instanceof MalformedInputException) {
			return new IllegalArgumentException(file + " is not valid UTF-8", ex);
		}
		if (ex instanceof CSVException) {
			return new IllegalArgumentException(file + ": " + ex.getMessage(), ex);
		}
		return new UncheckedIOException(ex);
	}

}
