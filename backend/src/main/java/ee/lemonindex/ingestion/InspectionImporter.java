package ee.lemonindex.ingestion;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import org.postgresql.PGConnection;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InspectionImporter {

	// Column names equal the file header, so COPY with HEADER MATCH rejects any other header.
	private static final String CREATE_STAGING_TABLE = """
			create temporary table inspection_staging (
			    "TEHNOYLEVAATUSPUNKT" text,
			    "PUNKTI_KOOD"         text,
			    "TOOTAJA"             text,
			    "YV_KUUPAEV"          text,
			    "YLEVAATUSLIIK"       text,
			    "YLEVAATUSOTSUS"      text,
			    "RIKKED"              text,
			    "SOIDUK_ID"           text,
			    "ESMANE_REG_AASTA"    text,
			    "MARK"                text,
			    "MUDEL"               text,
			    "KATEGOORIA"          text,
			    "KERETYYP"            text
			) on commit drop
			""";

	// FORCE_NULL makes a quoted empty value null, like an unquoted one.
	private static final String COPY_INTO_STAGING = """
			copy inspection_staging from stdin with (format csv, header match, encoding 'UTF8', force_null *)
			""";

	private static final String COUNT_ROWS_WITHOUT_MONTH = """
			select count(*) from inspection_staging where "YV_KUUPAEV" is null
			""";

	private static final String SELECT_YEARS = """
			select distinct extract(year from cast("YV_KUUPAEV" || '-01' as date))::int
			from inspection_staging
			order by 1
			""";

	private static final String DELETE_YEAR = """
			delete from inspection
			where inspection_month >= make_date(:year, 1, 1)
			  and inspection_month < make_date(:year + 1, 1, 1)
			""";

	private static final String INSERT_PASSENGER_CARS = """
			insert into inspection (inspection_month, inspection_type, decision, faults, vehicle_id,
			                        first_reg_year, make, model, category, body_type)
			select cast("YV_KUUPAEV" || '-01' as date),
			       "YLEVAATUSLIIK",
			       "YLEVAATUSOTSUS",
			       "RIKKED",
			       cast("SOIDUK_ID" as integer),
			       cast("ESMANE_REG_AASTA" as smallint),
			       "MARK",
			       "MUDEL",
			       "KATEGOORIA",
			       "KERETYYP"
			from inspection_staging
			where "KATEGOORIA" in ('M1', 'M1G')
			""";

	private final JdbcTemplate jdbcTemplate;

	private final JdbcClient jdbcClient;

	InspectionImporter(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
		this.jdbcClient = JdbcClient.create(jdbcTemplate);
	}

	@Transactional
	public ImportResult importFile(Path file) {
		rejectEndOfDataLine(file);
		// One import at a time, otherwise two imports of a year can both insert it. Plain selects are not blocked.
		jdbcClient.sql("lock table inspection in exclusive mode").update();
		jdbcClient.sql(CREATE_STAGING_TABLE).update();
		long rowsInFile = copyIntoStaging(file);
		if (rowsInFile == 0) {
			throw new IllegalArgumentException(file + " has no rows");
		}
		long rowsWithoutMonth = jdbcClient.sql(COUNT_ROWS_WITHOUT_MONTH).query(Long.class).single();
		if (rowsWithoutMonth > 0) {
			throw new IllegalArgumentException(file + ": " + rowsWithoutMonth + " rows have no YV_KUUPAEV");
		}
		List<Integer> years = jdbcClient.sql(SELECT_YEARS).query(Integer.class).list();
		if (years.size() != 1) {
			throw new IllegalArgumentException(file + " must have rows from exactly one year, found " + years);
		}
		int year = years.getFirst();
		jdbcClient.sql(DELETE_YEAR).param("year", year).update();
		int rowsImported = jdbcClient.sql(INSERT_PASSENGER_CARS).update();
		if (rowsImported == 0) {
			throw new IllegalArgumentException(file + " has no M1 or M1G rows");
		}
		jdbcClient.sql("analyze inspection").update();
		return new ImportResult(year, rowsInFile, rowsImported);
	}

	private static void rejectEndOfDataLine(Path file) {
		// Latin-1 reads any byte, so a file that is not UTF-8 gets past here and COPY reports it clearly.
		// \, ., CR and LF never occur inside UTF-8 multi-byte sequences, so no \. line is missed.
		try (BufferedReader reader = Files.newBufferedReader(file, StandardCharsets.ISO_8859_1)) {
			int n = 0;
			String line;
			while ((line = reader.readLine()) != null) {
				n++;
				if (line.equals("\\.")) {
					throw new IllegalArgumentException(
							file + ": line " + n + " is \\., which COPY may read as end of data");
				}
			}
		}
		catch (IOException ex) {
			throw new UncheckedIOException(ex);
		}
	}

	private long copyIntoStaging(Path file) {
		return jdbcTemplate.execute((ConnectionCallback<Long>) connection -> {
			try (InputStream in = Files.newInputStream(file)) {
				return connection.unwrap(PGConnection.class).getCopyAPI().copyIn(COPY_INTO_STAGING, in);
			}
			catch (IOException ex) {
				throw new UncheckedIOException(ex);
			}
		});
	}

}
