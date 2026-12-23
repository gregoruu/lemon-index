package ee.lemonindex.statistics.family;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

import ee.lemonindex.statistics.model.Generation;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.MappingIterator;
import tools.jackson.databind.ObjectReader;
import tools.jackson.dataformat.csv.CsvMapper;
import tools.jackson.dataformat.csv.CsvSchema;

@Component
public class Generations {

	private final List<GenerationRow> rows;

	Generations() throws IOException {
		this.rows = readRows();
	}

	public List<Generation> of(String make, String family) {
		List<GenerationRow> familyRows = rowsOf(make, family);
		List<Generation> generations = new ArrayList<>();
		for (int index = 0; index < familyRows.size(); index++) {
			GenerationRow row = familyRows.get(index);
			Integer toYear = yearBeforeTheNext(familyRows, index);
			String slug = Slug.of(row.code());
			Generation generation = new Generation(row.code(), slug, row.startYear(), toYear, row.source());
			generations.add(generation);
		}
		return generations;
	}

	private List<GenerationRow> rowsOf(String make, String family) {
		List<GenerationRow> familyRows = new ArrayList<>();
		for (GenerationRow row : rows) {
			if (row.make().equals(make) && row.family().equals(family)) {
				familyRows.add(row);
			}
		}
		Comparator<GenerationRow> byStartYear = Comparator.comparingInt(GenerationRow::startYear);
		familyRows.sort(byStartYear);
		return familyRows;
	}

	private Integer yearBeforeTheNext(List<GenerationRow> familyRows, int index) {
		int nextIndex = index + 1;
		if (nextIndex == familyRows.size()) {
			return null;
		}
		GenerationRow next = familyRows.get(nextIndex);
		return next.startYear() - 1;
	}

	private static List<GenerationRow> readRows() throws IOException {
		ClassPathResource file = new ClassPathResource("generations.csv");
		CsvMapper csvMapper = new CsvMapper();
		CsvSchema schema = CsvSchema.emptySchema().withHeader();
		try (InputStream input = file.getInputStream()) {
			ObjectReader reader = csvMapper.readerFor(GenerationRow.class).with(schema);
			MappingIterator<GenerationRow> rows = reader.readValues(input);
			return rows.readAll();
		}
	}

}
