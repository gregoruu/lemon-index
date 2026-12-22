# 19. Docker images

## Context
The API, the import and the site must run the same way on any host.

## Decision
- The API and the import share one image, so the import always runs the same code. The
  site has its own.
- The Compose services have profiles, so local development still starts only the
  database.

## Consequences
- A new Node major version must be changed in both `.nvmrc` and the frontend
  Dockerfile; the image build fails when they differ.
