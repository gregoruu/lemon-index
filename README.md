# Lemon Index

How often a car model fails the periodic inspection in Estonia, and which faults it fails for.

**[Open the site](https://lemon-index.polandcentral.cloudapp.azure.com)**

![The Volkswagen Golf page](docs/images/model-page.png)

Every model is compared with the average car first registered in the same year.

A Spring Boot backend imports the inspection data every month into PostgreSQL, and a Next.js site shows it. GitHub Actions tests every change and deploys it to Azure.

The reasons behind the main choices are in [docs/adr](docs/adr).

Data: [Estonian Transport Administration](https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis), CC BY 4.0.
