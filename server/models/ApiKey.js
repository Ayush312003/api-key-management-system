const mongoose = require('mongoose');

const ApiKeySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Please add a name for this API key'],
    maxlength: 50
  },
  keyHash: {
    type: String,
    required: true,
    select: false // Never return the hash to the client directly
  },
  keyPrefix: {
    type: String,
    required: true
    // e.g. "sk_live_abc123" (helps the user identify the key quickly)
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUsedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ApiKey', ApiKeySchema);
