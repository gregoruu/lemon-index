package ee.lemonindex.statistics;

record FamilySpelling(String makeSlug, String familySlug, String make, String family, long vehicles) {

	FamilyKey key() {
		return new FamilyKey(makeSlug, familySlug);
	}

}
