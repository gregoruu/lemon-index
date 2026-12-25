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

## Run on Azure

Create an SSH key that is used only for deployments:

```
ssh-keygen -t ed25519 -N '' -C lemon-index-deploy -f lemon-index-deploy
```

Create the server and the database in Azure Cloud Shell:

```
deploy/azure/create.sh <dns-name-label> "<contents of lemon-index-deploy.pub>" [database-location]
```

The database is created in Poland Central like the server. If Azure has no capacity for it there, delete the resource group and give another region, for example `northeurope`.

In the GitHub repository, set the variables `DEPLOY_HOST` and `DEPLOY_KNOWN_HOSTS` to the values it prints and the secret `DEPLOY_SSH_KEY` to the contents of `lemon-index-deploy`. Then re-run the latest CI run on `main`. From then on, every change to the application on `main` is deployed after its tests pass.

Import the data the first time, on the server in `/opt/lemon-index`:

```
docker compose run --rm import
```

## Data

[Maismaasõidukite tehnoülevaatused Eestis](https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis), Estonian Transport Administration (Transpordiamet), CC BY 4.0.
