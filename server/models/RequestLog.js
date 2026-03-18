const mongoose = require('mongoose');

const RequestLogSchema = new mongoose.Schema({
  apiKeyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ApiKey',
    required: true
  },
  endpoint: {
    type: String,
    required: true
  },
  method: {
    type: String,
    required: true
  },
  statusCode: {
    type: Number,
    required: true
  },
  responseTime: {
    type: Number, // in milliseconds
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

// Create index for fast querying by API Key and timestamp
RequestLogSchema.index({ apiKeyId: 1, timestamp: -1 });

module.exports = mongoose.model('RequestLog', RequestLogSchema);
