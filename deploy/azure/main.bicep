param location string = resourceGroup().location

@description('Region of the database, when the region of the server has no capacity for it.')
param databaseLocation string = location

@description('First part of the public host name, unique within the region.')
param dnsNameLabel string

param adminUsername string = 'azureuser'

@description('Public SSH key of azureuser.')
param sshPublicKey string

@secure()
param databasePassword string

var openPorts = [22, 80, 443]

resource securityGroup 'Microsoft.Network/networkSecurityGroups@2026-05-01' = {
  name: 'lemon-index-nsg'
  location: location
  properties: {
    securityRules: [
      for (port, i) in openPorts: {
        name: 'allow-tcp-${port}'
        properties: {
          priority: 100 + i * 10
          direction: 'Inbound'
          access: 'Allow'
          protocol: 'Tcp'
          sourceAddressPrefix: '*'
          sourcePortRange: '*'
          destinationAddressPrefix: '*'
          destinationPortRange: string(port)
        }
      }
    ]
  }
}

resource network 'Microsoft.Network/virtualNetworks@2026-05-01' = {
  name: 'lemon-index-vnet'
  location: location
  properties: {
    addressSpace: {
      addressPrefixes: ['10.0.0.0/24']
    }
    subnets: [
      {
        name: 'default'
        properties: {
          addressPrefix: '10.0.0.0/24'
          networkSecurityGroup: {
            id: securityGroup.id
          }
        }
      }
    ]
  }
}

resource publicIp 'Microsoft.Network/publicIPAddresses@2026-05-01' = {
  name: 'lemon-index-ip'
  location: location
  sku: {
    name: 'Standard'
  }
  properties: {
    publicIPAddressVersion: 'IPv4'
    publicIPAllocationMethod: 'Static'
    dnsSettings: {
      domainNameLabel: dnsNameLabel
    }
  }
}

resource networkInterface 'Microsoft.Network/networkInterfaces@2026-05-01' = {
  name: 'lemon-index-nic'
  location: location
  properties: {
    ipConfigurations: [
      {
        name: 'default'
        properties: {
          privateIPAllocationMethod: 'Dynamic'
          subnet: {
            id: network.properties.subnets[0].id
          }
          publicIPAddress: {
            id: publicIp.id
          }
        }
      }
    ]
  }
}

resource vm 'Microsoft.Compute/virtualMachines@2026-04-01' = {
  name: 'lemon-index-vm'
  location: location
  properties: {
    hardwareProfile: {
      vmSize: 'Standard_B2ats_v2'
    }
    securityProfile: {
      securityType: 'TrustedLaunch'
      uefiSettings: {
        secureBootEnabled: true
        vTpmEnabled: true
      }
    }
    storageProfile: {
      imageReference: {
        publisher: 'Canonical'
        offer: 'ubuntu-24_04-lts'
        sku: 'server'
        version: 'latest'
      }
      osDisk: {
        name: 'lemon-index-disk'
        createOption: 'FromImage'
        deleteOption: 'Delete'
        diskSizeGB: 64
        managedDisk: {
          storageAccountType: 'Premium_LRS'
        }
      }
    }
    osProfile: {
      computerName: 'lemon-index-vm'
      adminUsername: adminUsername
      customData: base64(loadTextContent('cloud-init.yaml'))
      linuxConfiguration: {
        disablePasswordAuthentication: true
        ssh: {
          publicKeys: [
            {
              path: '/home/${adminUsername}/.ssh/authorized_keys'
              keyData: sshPublicKey
            }
          ]
        }
      }
    }
    networkProfile: {
      networkInterfaces: [
        {
          id: networkInterface.id
          properties: {
            deleteOption: 'Delete'
          }
        }
      ]
    }
  }
}

resource databaseServer 'Microsoft.DBforPostgreSQL/flexibleServers@2026-10-01' = {
  name: 'lemon-index-db-${uniqueString(resourceGroup().id, databaseLocation)}'
  location: databaseLocation
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '17'
    administratorLogin: 'lemon'
    administratorLoginPassword: databasePassword
    storage: {
      storageSizeGB: 32
      autoGrow: 'Disabled'
    }
    backup: {
      backupRetentionDays: 7
      geoRedundantBackup: 'Disabled'
    }
    highAvailability: {
      mode: 'Disabled'
    }
    network: {
      publicNetworkAccess: 'Enabled'
    }
  }
}

resource database 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2026-10-01' = {
  parent: databaseServer
  name: 'lemonindex'
}

resource databaseFirewall 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2026-10-01' = {
  parent: databaseServer
  name: 'allow-vm'
  properties: {
    startIpAddress: publicIp.properties.ipAddress
    endIpAddress: publicIp.properties.ipAddress
  }
  dependsOn: [database]
}

output siteHost string = publicIp.properties.dnsSettings.fqdn
output databaseHost string = databaseServer.properties.fullyQualifiedDomainName
