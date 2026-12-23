package ee.lemonindex;

import com.tngtech.archunit.core.domain.JavaClasses;
import com.tngtech.archunit.core.importer.ClassFileImporter;
import com.tngtech.archunit.core.importer.ImportOption;
import org.junit.jupiter.api.Test;
import org.springframework.stereotype.Repository;

import static com.tngtech.archunit.lang.syntax.ArchRuleDefinition.noClasses;
import static com.tngtech.archunit.library.Architectures.layeredArchitecture;

class ArchitectureTests {

	@Test
	void onlyRepositoriesUseTheDatabase() {
		ImportOption withoutTests = new ImportOption.DoNotIncludeTests();
		JavaClasses classes = new ClassFileImporter().withImportOption(withoutTests).importPackages("ee.lemonindex");

		noClasses().that()
			.areNotAnnotatedWith(Repository.class)
			.should()
			.dependOnClassesThat()
			.resideInAnyPackage("org.springframework.jdbc..", "java.sql..", "javax.sql..")
			.because("SQL belongs in a @Repository class")
			.check(classes);
	}

	@Test
	void layersOnlyUseTheLayersBelow() {
		ImportOption withoutTests = new ImportOption.DoNotIncludeTests();
		JavaClasses classes = new ClassFileImporter().withImportOption(withoutTests).importPackages("ee.lemonindex");

		layeredArchitecture().consideringOnlyDependenciesInLayers()
			.layer("Controller").definedBy("..api..")
			.layer("Job").definedBy("..job..")
			.layer("Service").definedBy("..service..")
			.layer("Repository").definedBy("..repository..")
			.whereLayer("Controller").mayNotBeAccessedByAnyLayer()
			.whereLayer("Job").mayNotBeAccessedByAnyLayer()
			.whereLayer("Service").mayOnlyBeAccessedByLayers("Controller", "Job")
			.whereLayer("Repository").mayOnlyBeAccessedByLayers("Service")
			.check(classes);
	}

}
