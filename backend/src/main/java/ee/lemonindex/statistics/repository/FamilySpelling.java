package ee.lemonindex.statistics.repository;

public record FamilySpelling(String makeSlug, String familySlug, String make, String family, long vehicles) {

	public FamilyKey key() {
		return new FamilyKey(makeSlug, familySlug);
	}

}
