const express = require('express');
const { protectWithApiKey } = require('../middleware/apiAuthMiddleware');
const { rateLimiter } = require('../middleware/rateLimiter');
const { requestLogger } = require('../middleware/requestLogger');
const { getProtectedData } = require('../controllers/dataController');

const router = express.Router();

/**
 * @desc    Get protected data 
 * @route   GET /api/v1/data
 * @access  Private (Requires API Key)
 */
// 1. API key middleware (protectWithApiKey) verifies the key identity first
// 2. Request Logger middleware tracks the request, latency, and status code
// 3. Rate limiter middleware limits based on the identified user/key
// 4. Controller handles the request
router.get('/', protectWithApiKey, requestLogger, rateLimiter(5, 60000), getProtectedData);

module.exports = router;
