const {
  TopicCreateTransaction,
  TopicMessageSubmitTransaction,
  TopicMessageQuery,
} = require('@hashgraph/sdk');
const { getHederaClient } = require('../config/hedera');
const logger = require('../utils/logger');

/**
 * Create a new HCS topic for asset events
 * @param {string} memo - Topic memo/description
 * @returns {Promise<string>} - Topic ID
 */
const createTopic = async (memo = 'Real Estate Asset Events') => {
  try {
    const client = getHederaClient();

    logger.info('Creating HCS topic', { memo });

    const topicCreateTx = await new TopicCreateTransaction()
      .setTopicMemo(memo)
      .setAdminKey(client.operatorPublicKey)
      .setSubmitKey(client.operatorPublicKey)
      .execute(client);

    const receipt = await topicCreateTx.getReceipt(client);
    const topicId = receipt.topicId.toString();

    logger.info('Topic created successfully', { topicId });

    return topicId;
  } catch (error) {
    logger.error('Error creating topic', error);
    throw new Error(`Failed to create topic: ${error.message}`);
  }
};

/**
 * Submit a message to an HCS topic
 * @param {string} topicId - Topic ID
 * @param {object} message - Message object to submit
 * @returns {Promise<string>} - Sequence number
 */
const submitMessage = async (topicId, message) => {
  try {
    const client = getHederaClient();
    const messageString = JSON.stringify(message);

    logger.info('Submitting message to topic', { topicId, messageType: message.type });

    const submitTx = await new TopicMessageSubmitTransaction()
      .setTopicId(topicId)
      .setMessage(messageString)
      .execute(client);

    const receipt = await submitTx.getReceipt(client);
    const sequenceNumber = receipt.topicSequenceNumber.toString();

    logger.info('Message submitted successfully', { sequenceNumber });

    return sequenceNumber;
  } catch (error) {
    logger.error('Error submitting message', error);
    throw new Error(`Failed to submit message: ${error.message}`);
  }
};

/**
 * Get messages from a topic
 * @param {string} topicId - Topic ID
 * @param {number} limit - Number of messages to retrieve (default: 100)
 * @returns {Promise<Array>} - Array of messages
 */
const getTopicMessages = async (topicId, limit = 100) => {
  try {
    const client = getHederaClient();
    const messages = [];

    logger.info('Retrieving topic messages', { topicId, limit });

    return new Promise((resolve, reject) => {
      const query = new TopicMessageQuery()
        .setTopicId(topicId)
        .setLimit(limit);

      const timeout = setTimeout(() => {
        resolve(messages);
      }, 5000); // 5 second timeout

      query.subscribe(
        client,
        (message) => {
          try {
            const messageString = Buffer.from(message.contents).toString('utf8');
            const parsedMessage = JSON.parse(messageString);
            
            messages.push({
              sequenceNumber: message.sequenceNumber.toString(),
              consensusTimestamp: message.consensusTimestamp.toDate(),
              message: parsedMessage,
            });

            if (messages.length >= limit) {
              clearTimeout(timeout);
              resolve(messages);
            }
          } catch (error) {
            logger.error('Error parsing message', error);
          }
        },
        (error) => {
          clearTimeout(timeout);
          logger.error('Error in topic subscription', error);
          reject(error);
        }
      );
    });
  } catch (error) {
    logger.error('Error getting topic messages', error);
    throw new Error(`Failed to get topic messages: ${error.message}`);
  }
};

module.exports = {
  createTopic,
  submitMessage,
  getTopicMessages,
};

