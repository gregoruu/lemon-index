# lemon-index

## Run with Docker

Copy `.env.example` to `.env` and set `POSTGRES_PASSWORD`.

Start the site on http://localhost:3000:

```
docker compose --profile app up --build
```

Import the inspection data:

```
docker compose run --rm --build import
```

Stop everything and keep the data:

```
docker compose --profile app down
```
