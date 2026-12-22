# 21. Models of a make

## Context
A make page compares about 20 models with the average car. The list of all models has
no such comparison, so the page would have to read 600 models and compute it itself.

## Decision
- Makes have their own endpoint, which reads only the counts of one make.
- Models are ordered by their ratio to the average car, best first.

## Consequences
- Two queries exist again for one make, so that they can use the slug index.
- A model with few inspections can come first by chance. Its interval shows that.
