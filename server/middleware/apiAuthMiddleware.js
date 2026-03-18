const ApiKey = require('../models/ApiKey');
const User = require('../models/User');
const apiKeyService = require('../services/apiKeyService');

/**
 * Middleware to protect routes that require a valid API Key.
 * Expects the API Key in the 'x-api-key' header.
 */
const protectWithApiKey = async (req, res, next) => {
  try {
    // 1. Extract API key from header
    const rawKey = req.header('x-api-key');

    if (!rawKey) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No API key provided in x-api-key header.'
      });
    }

    // 2. Hash the incoming key to match our database storage
    const keyHash = apiKeyService.hashKey(rawKey);

    // 3. Find the key in the database (we must explicitly select keyHash if we need it, but we can just query by it)
    const apiKeyDoc = await ApiKey.findOne({ keyHash });

    if (!apiKeyDoc) {
      return res.status(401).json({
        success: false,
        error: 'Invalid API key.'
      });
    }

    // 4. Check if the key is active / revoked
    if (!apiKeyDoc.isActive) {
      return res.status(401).json({
        success: false,
        error: 'This API key has been revoked or deactivated.'
      });
    }

    // 5. Update last used timestamp (fire and forget, no need to await strictly to save latency)
    apiKeyDoc.lastUsedAt = Date.now();
    apiKeyDoc.save().catch(err => console.error('Failed to update API key lastUsedAt:', err));

    // 6. Fetch the user associated with this key
    const user = await User.findById(apiKeyDoc.user).select('-password');
    
    if (!user) {
        return res.status(401).json({
            success: false,
            error: 'User associated with this API key no longer exists.'
          });
    }

    // 7. Attach API key info and User object to the request
    req.apiKey = apiKeyDoc;
    req.user = user;

    // 8. Proceed to the controller
    next();
  } catch (error) {
    console.error('API Key Auth Middleware Error:', error);
    res.status(500).json({ success: false, error: 'Server validation error' });
  }
};

module.exports = { protectWithApiKey };
