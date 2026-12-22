# 19. Docker images

## Context
The API, the import and the site must run the same way on any host. Local
development must still start only the database, through `spring-boot-docker-compose`.

## Decision
- The API and the import share one backend image; the `import` Spring profile
  selects the import. The site has its own image, built from Next.js standalone output.
- Both images are built in stages, target `linux/amd64` and run as a non-root user.
- The JVM heap may use 75% of the container's memory. The import container gets 2 GiB,
  so its heap can grow to 1.5 GiB.
- In `compose.yaml` the backend and frontend have the profile `app` and the import
  the profile `import`, so only PostgreSQL starts in local development.
- CI builds both images but does not publish them.

## Consequences
- The import always runs the same code as the API.
- A new Node major version must be changed in both `.nvmrc` and the frontend
  Dockerfile; the image build fails when they differ.
