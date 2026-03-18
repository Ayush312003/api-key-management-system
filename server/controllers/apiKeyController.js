const ApiKey = require('../models/ApiKey');
const apiKeyService = require('../services/apiKeyService');

// @desc    Generate a new API key
// @route   POST /api/v1/api-keys
// @access  Private
const createApiKey = async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, error: 'Please provide a name for your API key' });
    }

    // Call our service to generate a secure raw key and a hash
    const { rawKey, keyHash, keyPrefix } = apiKeyService.generateKey();

    // Store ONLY the hash in the database
    const apiKey = await ApiKey.create({
      user: req.user.id,
      name,
      keyHash,
      keyPrefix
    });

    // We only show the rawKey ONCE here. If they lose it, they have to generate a new one.
    res.status(201).json({
      success: true,
      message: 'Please save this key. It will not be shown again.',
      data: {
        id: apiKey._id,
        name: apiKey.name,
        key: rawKey,
        createdAt: apiKey.createdAt
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all API keys for logged in user
// @route   GET /api/v1/api-keys
// @access  Private
const getApiKeys = async (req, res, next) => {
  try {
    // Only fetch keys belonging to the logged in user
    const apiKeys = await ApiKey.find({ user: req.user.id });

    res.status(200).json({
      success: true,
      count: apiKeys.length,
      data: apiKeys
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Revoke (Delete) an API key
// @route   DELETE /api/v1/api-keys/:id
// @access  Private
const revokeApiKey = async (req, res, next) => {
  try {
    const apiKey = await ApiKey.findById(req.params.id);

    if (!apiKey) {
      return res.status(404).json({ success: false, error: 'API key not found' });
    }

    // Make sure user owns the API key
    if (apiKey.user.toString() !== req.user.id) {
      return res.status(401).json({ success: false, error: 'User not authorized to delete this key' });
    }

    await apiKey.deleteOne();

    res.status(200).json({
      success: true,
      message: 'API Key revoked',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createApiKey,
  getApiKeys,
  revokeApiKey
};
