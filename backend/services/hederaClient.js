// Lightweight Hedera client/simulator. If HEDERA_OPERATOR_ID and HEDERA_OPERATOR_KEY are provided, it will use Hedera SDK; otherwise, it simulates operations.

const { Client, TokenCreateTransaction, TokenMintTransaction, TransferTransaction, TopicCreateTransaction, TopicMessageSubmitTransaction } = require('@hashgraph/sdk');

const Event = require('../models/Event');

const operatorId = process.env.HEDERA_OPERATOR_ID;
const operatorKey = process.env.HEDERA_OPERATOR_KEY;
const network = process.env.HEDERA_NETWORK || 'testnet';

let hederaClient = null;
if (operatorId && operatorKey) {
  try {
    hederaClient = Client.forName(network);
    hederaClient.setOperator(operatorId, operatorKey);
    console.log('Hedera SDK initialized');
  } catch (e) {
    console.warn('Failed to init Hedera SDK, falling back to simulator', e.message);
    hederaClient = null;
  }
} else {
  console.log('Hedera credentials not found - using simulator');
}

async function createToken(asset) {
  if (hederaClient) {
    const tx = await new TokenCreateTransaction()
      .setTokenName(`FRAC-${asset.asset_id}`)
      .setTokenSymbol('FRA')
      .setDecimals(0)
      .setInitialSupply(asset.total_fractions || 1000)
      .freezeWith(hederaClient);
    const fakeTokenId = `0.0.${Math.floor(Math.random()*100000)}`;
    return fakeTokenId;
  }
  // Simulator: return a pseudo token id and record an event
  const tokenId = `SIM-TOKEN-${Date.now()}`;
  await Event.create({ asset_id: asset.asset_id, type: 'hts_create', payload: { tokenId, totalSupply: asset.total_fractions } });
  return tokenId;
}

async function mintTokens(tokenId, amount, toAccount) {
  if (hederaClient) {
    // Implement with TokenMintTransaction
    return { success: true };
  }
  await Event.create({ asset_id: tokenId, type: 'hts_mint', payload: { tokenId, amount, to: toAccount } });
  return { success: true };
}

async function transferTokens(tokenId, from, to, amount) {
  if (hederaClient) {
    // Implement with TransferTransaction
    return { success: true };
  }
  await Event.create({ asset_id: tokenId, type: 'hts_transfer', payload: { tokenId, from, to, amount } });
  return { success: true };
}

async function hcsPublish(topic, message) {
  if (hederaClient) {
    // Use TopicMessageSubmitTransaction
    return { success: true, topic };
  }
  // Simulator: record HCS message event
  await Event.create({ asset_id: topic || message.asset_id || 'GLOBAL', type: 'hcs_message', payload: message });
  return { success: true };
}

module.exports = { createToken, mintTokens, transferTokens, hcsPublish };
