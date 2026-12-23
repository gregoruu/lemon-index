package ee.lemonindex.inspection.file;

import java.io.InputStream;

import ee.lemonindex.inspection.model.Inspection;
import org.springframework.stereotype.Component;
import tools.jackson.databind.MappingIterator;
import tools.jackson.dataformat.csv.CsvMapper;
import tools.jackson.dataformat.csv.CsvReadFeature;
import tools.jackson.dataformat.csv.CsvSchema;

@Component
public class InspectionFileReader {

	private final CsvMapper csvMapper = CsvMapper.builder()
		.enable(CsvReadFeature.EMPTY_STRING_AS_NULL)
		.enable(CsvReadFeature.FAIL_ON_MISSING_COLUMNS)
		.disable(CsvReadFeature.ALLOW_TRAILING_COMMA)
		.build();

	public MappingIterator<Inspection> read(InputStream input) {
		CsvSchema schema = fileSchema();
		return csvMapper.readerFor(Inspection.class).with(schema).readValues(input);
	}

	private CsvSchema fileSchema() {
		CsvSchema.Builder schema = CsvSchema.builder();
		for (FileColumn column : FileColumn.values()) {
			schema.addColumn(column.name());
		}
		schema.setUseHeader(true);
		schema.setStrictHeaders(true);
		return schema.build();
	}

}
