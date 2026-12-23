package ee.lemonindex.inspection.repository;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ImportedFileRepository {

	private final JdbcClient jdbcClient;

	ImportedFileRepository(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public boolean isImported(String name) {
		return jdbcClient.sql("select exists (select 1 from imported_file where name = :name)")
			.param("name", name)
			.query(Boolean.class)
			.single();
	}

	public boolean isImported(String name, String sha256) {
		return jdbcClient.sql("select exists (select 1 from imported_file where name = :name and sha256 = :sha256)")
			.param("name", name)
			.param("sha256", sha256)
			.query(Boolean.class)
			.single();
	}

	public void save(String name, String sha256) {
		jdbcClient.sql("""
				insert into imported_file (name, sha256, imported_at)
				values (:name, :sha256, now())
				on conflict (name) do update
				set sha256 = excluded.sha256, imported_at = excluded.imported_at
				""")
			.param("name", name)
			.param("sha256", sha256)
			.update();
	}

}
