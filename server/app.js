const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middlewares
app.use(express.json()); // Parse JSON payloads
app.use(express.urlencoded({ extended: true }));
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(helmet()); // Set security HTTP headers
app.use(morgan('dev')); // HTTP request logger

// Import and mount global Rate Limiter (Fallback to IP if no API key)
const { rateLimiter } = require('./middleware/rateLimiter');
// Example: limit each user/IP to 100 requests per 1 minute (60000ms)
app.use(rateLimiter(100, 60000));

// Default Route
app.get('/', (req, res) => {
  res.json({ message: 'API Key Management System API is running' });
});

// Import Routes
const authRoutes = require('./routes/authRoutes');
const apiKeyRoutes = require('./routes/apiKeyRoutes');

// Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/api-keys', apiKeyRoutes);
app.use('/api/v1/data', require('./routes/dataRoutes'));
app.use('/api/v1/analytics', require('./routes/analyticsRoutes'));

// Global Error Handler Middleware
app.use(errorHandler);

module.exports = app;
