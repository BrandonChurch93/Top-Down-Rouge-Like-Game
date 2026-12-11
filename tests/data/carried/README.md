# Byte copies of carried files, for the tests of the data

`styles.json` is a byte copy of `research/round7/compose/styles.json` (the carried styles of the composed screens), kept here so that `tests/data/chest-show-ground.test.ts` runs on a seat that holds no file of `research/` (the lead's word pb31, Dec 10, 2026, 11:02 AM MT).

It is not a source of the data: the build reads the file of `research/`, never this one. The test holds the copy to the sha256 the made data's record names for the file the build read (`src/data/provenance/ui.json`, `styles.sha256`), so a copy gone stale fails by name. To mend it then: copy the file anew, byte for byte.
