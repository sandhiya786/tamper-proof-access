import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const fabricConfig = {
  channelName: process.env.FABRIC_CHANNEL_NAME || 'mychannel',
  chaincodeName: process.env.FABRIC_CHAINCODE_NAME || 'accesscontrol',
  mspId: process.env.FABRIC_MSP_ID || 'Org1MSP',
  walletPath: path.join(__dirname, '../fabric/wallet'),
  networkPath: path.join(__dirname, '../network'),
  connectionProfilePath: path.join(__dirname, '../network/connection-profile/connection-org1.json')
};

export const fabricGatewayConfig = {
  identity: 'appUser',
  discovery: { enabled: true, asLocalhost: true }
};