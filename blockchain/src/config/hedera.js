const { Client, PrivateKey } = require('@hashgraph/sdk');

let client = null;

const initializeHederaClient = () => {
  try {
    // Validate environment variables
    if (!process.env.HEDERA_OPERATOR_ID || !process.env.HEDERA_OPERATOR_KEY) {
      throw new Error('Hedera operator credentials not found in environment variables');
    }

    // Parse the private key
    const operatorKey = PrivateKey.fromStringDer(process.env.HEDERA_OPERATOR_KEY);
    const operatorId = process.env.HEDERA_OPERATOR_ID;

    // Create client for testnet
    if (process.env.HEDERA_NETWORK === 'testnet') {
      client = Client.forTestnet();
    } else if (process.env.HEDERA_NETWORK === 'mainnet') {
      client = Client.forMainnet();
    } else {
      client = Client.forTestnet(); // Default to testnet
    }

    // Set operator
    client.setOperator(operatorId, operatorKey);

    console.log(`Hedera client initialized for ${process.env.HEDERA_NETWORK || 'testnet'}`);
    console.log(`Operator Account: ${operatorId}`);

    return client;
  } catch (error) {
    console.error('Error initializing Hedera client:', error.message);
    throw error;
  }
};

const getHederaClient = () => {
  if (!client) {
    client = initializeHederaClient();
  }
  return client;
};

module.exports = {
  initializeHederaClient,
  getHederaClient,
};

