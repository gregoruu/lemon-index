#!/usr/bin/env bash
set -euo pipefail

if [ $# -lt 2 ] || [ $# -gt 3 ]; then
  echo "Usage: $0 <dns-name-label> <ssh-public-key> [database-location]" >&2
  exit 1
fi

dns_name_label=$1
ssh_public_key=$2
location=polandcentral
database_location=${3:-$location}
resource_group=lemon-index-rg
database_password=Aa1$(openssl rand -hex 24)

cd "$(dirname "$0")"

if [ "$(az group exists --name "$resource_group")" = true ]; then
  echo "Resource group $resource_group already exists. Delete it with: az group delete --name $resource_group" >&2
  exit 1
fi

az group create --name "$resource_group" --location "$location" --output none

outputs=$(az deployment group create \
  --resource-group "$resource_group" \
  --template-file main.bicep \
  --parameters dnsNameLabel="$dns_name_label" sshPublicKey="$ssh_public_key" databaseLocation="$database_location" databasePassword="$database_password" \
  --query "properties.outputs.[siteHost.value, databaseHost.value]" \
  --output tsv)
{ read -r site_host; read -r database_host; } <<< "$outputs"

database_url="jdbc:postgresql://$database_host:5432/lemonindex?sslmode=verify-full&sslfactory=org.postgresql.ssl.DefaultJavaSSLFactory"

az vm run-command invoke \
  --resource-group "$resource_group" \
  --name lemon-index-vm \
  --command-id RunShellScript \
  --scripts "set -e
cloud-init status --wait || [ \$? -eq 2 ]
umask 077
cat > /opt/lemon-index/.env <<'ENV'
SITE_ADDRESS=$site_host
DATABASE_URL=$database_url
POSTGRES_PASSWORD=$database_password
ENV
chown azureuser:azureuser /opt/lemon-index/.env
sed 's/^/DEPLOY_KNOWN_HOSTS: $site_host /' /etc/ssh/ssh_host_ed25519_key.pub" \
  --query "value[0].message" \
  --output tsv

echo "DEPLOY_HOST: $site_host"
