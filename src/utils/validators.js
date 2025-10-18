/**
 * Validate asset registration data
 * @param {object} data - Asset data
 * @returns {object} - { isValid, errors }
 */
const validateAssetData = (data) => {
  const errors = [];

  if (!data.type || !['House', 'Land', 'Shop', 'Apartment', 'Commercial'].includes(data.type)) {
    errors.push('Invalid asset type. Must be: House, Land, Shop, Apartment, or Commercial');
  }

  if (!data.totalFractions || data.totalFractions < 1) {
    errors.push('Total fractions must be at least 1');
  }

  if (!data.description || data.description.trim() === '') {
    errors.push('Asset description is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate transfer request data
 * @param {object} data - Transfer data
 * @returns {object} - { isValid, errors }
 */
const validateTransferRequest = (data) => {
  const errors = [];

  if (!data.assetId) {
    errors.push('Asset ID is required');
  }

  if (!data.to) {
    errors.push('Recipient (to) is required');
  }

  if (!data.fractions || data.fractions < 1) {
    errors.push('Fractions must be at least 1');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate risk score data
 * @param {object} data - Risk score data
 * @returns {object} - { isValid, errors }
 */
const validateRiskScoreData = (data) => {
  const errors = [];

  if (!data.assetId) {
    errors.push('Asset ID is required');
  }

  if (data.valuation === undefined || data.valuation < 0) {
    errors.push('Valuation must be a positive number');
  }

  if (data.riskScore === undefined || data.riskScore < 0 || data.riskScore > 1) {
    errors.push('Risk score must be between 0 and 1');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

module.exports = {
  validateAssetData,
  validateTransferRequest,
  validateRiskScoreData,
};

