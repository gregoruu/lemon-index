package ee.lemonindex.statistics;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.databind.MappingIterator;
import tools.jackson.dataformat.csv.CsvMapper;
import tools.jackson.dataformat.csv.CsvSchema;

@Component
class ModelFamilies {

	private final Map<MakeAndName, String> exceptions = new HashMap<>();

	private final Map<MakeAndName, String> displayNames = new HashMap<>();

	ModelFamilies() {
		loadExceptions();
		loadDisplayNames();
	}

	String familyOf(String make, String model) {
		String ruleFamily = ModelNameRules.familyOf(make, model);
		MakeAndName ruleFamilyKey = new MakeAndName(make, ruleFamily);
		String family = exceptions.getOrDefault(ruleFamilyKey, ruleFamily);
		MakeAndName modelKey = new MakeAndName(make, model);
		return exceptions.getOrDefault(modelKey, family);
	}

	boolean lacksFamily(String make, String model) {
		MakeAndName modelKey = new MakeAndName(make, model);
		boolean hasException = exceptions.containsKey(modelKey);
		return ModelNameRules.dropsEveryWord(make, model) && !hasException;
	}

	String displayName(String make, String family) {
		MakeAndName familyKey = new MakeAndName(make, family);
		String listedName = displayNames.get(familyKey);
		if (listedName != null) {
			return listedName;
		}
		return DisplayName.of(family);
	}

	private void loadExceptions() {
		List<FamilyException> rows = read("model-families.csv", FamilyException.class);
		for (FamilyException row : rows) {
			MakeAndName key = new MakeAndName(row.make(), row.name());
			exceptions.put(key, row.family());
		}
	}

	private void loadDisplayNames() {
		List<FamilyDisplayName> rows = read("model-names.csv", FamilyDisplayName.class);
		for (FamilyDisplayName row : rows) {
			MakeAndName key = new MakeAndName(row.make(), row.family());
			displayNames.put(key, row.displayName());
		}
	}

	private <T> List<T> read(String resource, Class<T> type) {
		CsvMapper csvMapper = new CsvMapper();
		CsvSchema schema = CsvSchema.emptySchema().withHeader();
		ClassPathResource file = new ClassPathResource(resource);
		try (InputStream input = file.getInputStream();
				MappingIterator<T> rows = csvMapper.readerFor(type).with(schema).readValues(input)) {
			return rows.readAll();
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

}
