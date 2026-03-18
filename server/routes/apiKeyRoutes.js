const express = require('express');
const { createApiKey, getApiKeys, revokeApiKey } = require('../controllers/apiKeyController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All API Key routes require the user to be logged in via their JWT
router.use(protect);

router
  .route('/')
  .post(createApiKey)
  .get(getApiKeys);

router
  .route('/:id')
  .delete(revokeApiKey);

module.exports = router;
