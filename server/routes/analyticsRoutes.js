const express = require('express');
const { getSummary, getTopEndpoints } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * We protect analytics routes with the standard User JWT token 
 * (NOT the API key), because a developer views their dashboard 
 * inside our web application, not by making external API calls.
 */
router.use(protect);

router.get('/summary', getSummary);
router.get('/top-endpoints', getTopEndpoints);

module.exports = router;
