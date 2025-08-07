#!/bin/bash

# Hyperledger Fabric Network Startup Script
# This script would be used in production to start the blockchain network

set -e

echo "🚀 Starting Hyperledger Fabric Network..."

# Set environment variables
export FABRIC_CFG_PATH=$PWD/configtx
export CHANNEL_NAME=mychannel
export CHAINCODE_NAME=accesscontrol
export CHAINCODE_PATH=../chaincode/accesscontrol

# Clean up previous network
echo "🧹 Cleaning up previous network..."
docker-compose -f docker-compose.yaml down --volumes --remove-orphans
docker system prune -af

# Generate crypto materials
echo "🔐 Generating crypto materials..."
cryptogen generate --config=crypto-config.yaml

# Generate genesis block
echo "📦 Generating genesis block..."
configtxgen -profile TwoOrgsOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block

# Generate channel configuration transaction
echo "🔧 Generating channel configuration..."
configtxgen -profile TwoOrgsChannel -outputCreateChannelTx ./channel-artifacts/channel.tx -channelID $CHANNEL_NAME

# Generate anchor peer transactions
echo "⚓ Generating anchor peer transactions..."
configtxgen -profile TwoOrgsChannel -outputAnchorPeersUpdate ./channel-artifacts/Org1MSPanchors.tx -channelID $CHANNEL_NAME -asOrg Org1MSP
configtxgen -profile TwoOrgsChannel -outputAnchorPeersUpdate ./channel-artifacts/Org2MSPanchors.tx -channelID $CHANNEL_NAME -asOrg Org2MSP

# Start the network
echo "🌐 Starting the network..."
docker-compose -f docker-compose.yaml up -d

# Wait for containers to start
echo "⏳ Waiting for containers to start..."
sleep 10

# Create the channel
echo "📺 Creating channel..."
docker exec cli peer channel create -o orderer.example.com:7050 -c $CHANNEL_NAME -f ./channel-artifacts/channel.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Join peers to the channel
echo "🤝 Joining peers to channel..."
docker exec cli peer channel join -b mychannel.block

# Set anchor peers
echo "⚓ Setting anchor peers..."
docker exec cli peer channel update -o orderer.example.com:7050 -c $CHANNEL_NAME -f ./channel-artifacts/Org1MSPanchors.tx --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Package and install chaincode
echo "📦 Packaging and installing chaincode..."
docker exec cli peer lifecycle chaincode package ${CHAINCODE_NAME}.tar.gz --path ${CHAINCODE_PATH} --lang node --label ${CHAINCODE_NAME}_1.0

docker exec cli peer lifecycle chaincode install ${CHAINCODE_NAME}.tar.gz

# Query installed chaincode
echo "🔍 Querying installed chaincode..."
docker exec cli peer lifecycle chaincode queryinstalled

# Get package ID
CC_PACKAGE_ID=$(docker exec cli peer lifecycle chaincode queryinstalled | grep ${CHAINCODE_NAME}_1.0 | awk '{print $3}' | sed 's/,//')

# Approve chaincode for Org1
echo "✅ Approving chaincode for Org1..."
docker exec cli peer lifecycle chaincode approveformyorg -o orderer.example.com:7050 --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version 1.0 --package-id $CC_PACKAGE_ID --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Check commit readiness
echo "🔍 Checking commit readiness..."
docker exec cli peer lifecycle chaincode checkcommitreadiness --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version 1.0 --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Commit chaincode
echo "🚀 Committing chaincode..."
docker exec cli peer lifecycle chaincode commit -o orderer.example.com:7050 --channelID $CHANNEL_NAME --name $CHAINCODE_NAME --version 1.0 --sequence 1 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem --peerAddresses peer0.org1.example.com:7051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt

# Initialize chaincode
echo "🎯 Initializing chaincode..."
docker exec cli peer chaincode invoke -o orderer.example.com:7050 --tls --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem -C $CHANNEL_NAME -n $CHAINCODE_NAME --peerAddresses peer0.org1.example.com:7051 --tlsRootCertFiles /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt -c '{"function":"initLedger","Args":[]}'

echo "✅ Network setup complete!"
echo "📍 Orderer: orderer.example.com:7050"
echo "📍 Peer0 Org1: peer0.org1.example.com:7051"
echo "📍 Peer0 Org2: peer0.org2.example.com:9051"
echo "📍 Channel: $CHANNEL_NAME"
echo "📍 Chaincode: $CHAINCODE_NAME"
echo ""
echo "🔗 You can now connect your applications to the network!"