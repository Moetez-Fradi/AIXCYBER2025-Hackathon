const {
  TokenCreateTransaction,
  TokenType,
  TokenSupplyType,
  TokenMintTransaction,
  TransferTransaction,
  AccountBalanceQuery,
  TokenAssociateTransaction,
} = require('@hashgraph/sdk');
const { getHederaClient } = require('../config/hedera');
const logger = require('../utils/logger');

/**
 * Create a fungible token for property fractions
 * @param {string} assetId - Asset identifier
 * @param {string} assetName - Asset name/description
 * @param {number} totalSupply - Total supply of fractions
 * @returns {Promise<string>} - Token ID
 */
const createFractionToken = async (assetId, assetName, totalSupply) => {
  try {
    const client = getHederaClient();
    const operatorId = client.operatorAccountId;
    const operatorKey = client.operatorPublicKey;

    logger.info('Creating fraction token', { assetId, totalSupply });

    // Create the token
    const tokenCreateTx = await new TokenCreateTransaction()
      .setTokenName(`Property-${assetId}`)
      .setTokenSymbol(assetName.substring(0, 4).toUpperCase())
      .setTokenType(TokenType.FungibleCommon)
      .setDecimals(0)
      .setInitialSupply(totalSupply)
      .setTreasuryAccountId(operatorId)
      .setSupplyType(TokenSupplyType.Finite)
      .setMaxSupply(totalSupply)
      .setAdminKey(operatorKey)
      .setSupplyKey(operatorKey)
      .setFreezeDefault(false)
      .execute(client);

    const receipt = await tokenCreateTx.getReceipt(client);
    const tokenId = receipt.tokenId.toString();

    logger.info('Token created successfully', { tokenId, assetId });

    return tokenId;
  } catch (error) {
    logger.error('Error creating fraction token', error);
    throw new Error(`Failed to create token: ${error.message}`);
  }
};

/**
 * Transfer fractions between accounts
 * @param {string} tokenId - Token ID
 * @param {string} fromAccountId - Sender account ID
 * @param {string} toAccountId - Recipient account ID
 * @param {number} amount - Amount to transfer
 * @returns {Promise<string>} - Transaction hash
 */
const transferFractions = async (tokenId, fromAccountId, toAccountId, amount) => {
  try {
    const client = getHederaClient();

    logger.info('Transferring fractions', { tokenId, from: fromAccountId, to: toAccountId, amount });

    // Note: In production, you would need to associate the token with the recipient account first
    // For MVP, we're assuming the operator account is managing all transfers

    const transferTx = await new TransferTransaction()
      .addTokenTransfer(tokenId, fromAccountId, -amount)
      .addTokenTransfer(tokenId, toAccountId, amount)
      .execute(client);

    const receipt = await transferTx.getReceipt(client);
    const txHash = transferTx.transactionId.toString();

    logger.info('Transfer successful', { txHash, status: receipt.status.toString() });

    return txHash;
  } catch (error) {
    logger.error('Error transferring fractions', error);
    throw new Error(`Failed to transfer fractions: ${error.message}`);
  }
};

/**
 * Get token balance for an account
 * @param {string} tokenId - Token ID
 * @param {string} accountId - Account ID to query
 * @returns {Promise<number>} - Token balance
 */
const getTokenBalance = async (tokenId, accountId) => {
  try {
    const client = getHederaClient();

    logger.debug('Querying token balance', { tokenId, accountId });

    const balanceQuery = await new AccountBalanceQuery()
      .setAccountId(accountId)
      .execute(client);

    const balance = balanceQuery.tokens.get(tokenId);

    return balance ? balance.toNumber() : 0;
  } catch (error) {
    logger.error('Error querying token balance', error);
    throw new Error(`Failed to get token balance: ${error.message}`);
  }
};

/**
 * Associate token with account (required before receiving tokens)
 * @param {string} tokenId - Token ID
 * @param {string} accountId - Account ID
 * @returns {Promise<boolean>} - Success status
 */
const associateToken = async (tokenId, accountId) => {
  try {
    const client = getHederaClient();

    logger.info('Associating token with account', { tokenId, accountId });

    const associateTx = await new TokenAssociateTransaction()
      .setAccountId(accountId)
      .setTokenIds([tokenId])
      .execute(client);

    const receipt = await associateTx.getReceipt(client);

    logger.info('Token associated successfully', { status: receipt.status.toString() });

    return true;
  } catch (error) {
    logger.error('Error associating token', error);
    throw new Error(`Failed to associate token: ${error.message}`);
  }
};

module.exports = {
  createFractionToken,
  transferFractions,
  getTokenBalance,
  associateToken,
};

