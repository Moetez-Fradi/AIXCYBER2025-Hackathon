const crypto = require('crypto');

/**
 * Generate SHA-256 hash from content
 * @param {string|object} content - Content to hash
 * @returns {string} - Hexadecimal hash
 */
const generateDocHash = (content) => {
  const data = typeof content === 'object' ? JSON.stringify(content) : content;
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Generate a unique ID
 * @param {string} prefix - Prefix for the ID
 * @returns {string} - Unique ID
 */
const generateUniqueId = (prefix = 'ID') => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(4).toString('hex');
  return `${prefix}_${timestamp}_${random}`;
};

module.exports = {
  generateDocHash,
  generateUniqueId,
};

