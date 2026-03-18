const crypto = require('crypto');

/**
 * Service to handle secure generation and hashing of API Keys.
 */
const apiKeyService = {
  /**
   * Generates a new cryptographically secure API key.
   * @param {string} environment - e.g., 'live' or 'test'
   * @returns {Object} object containing the raw key, the hash, and a safe prefix.
   */
  generateKey: (environment = 'live') => {
    // 1. Generate 32 bytes of secure random data
    const randomBuffer = crypto.randomBytes(32);
    
    // 2. Convert to base64url for a clean, URL-safe string
    const randomString = randomBuffer.toString('base64url');
    
    // 3. Construct the actual key the user will see
    const rawKey = `sk_${environment}_${randomString}`;
    
    // 4. Create a safe prefix they can use to identify the key later
    // e.g., sk_live_ABC12*****
    const keyPrefix = rawKey.substring(0, 15);

    // 5. Hash the raw key using SHA-256 for secure database storage
    const keyHash = crypto
      .createHash('sha256')
      .update(rawKey)
      .digest('hex');

    return {
      rawKey,
      keyHash,
      keyPrefix
    };
  },

  /**
   * Hashes an incoming API key to compare against the database.
   * @param {string} rawKey - The plain-text key from the request header 
   * @returns {string} The SHA-256 hash
   */
  hashKey: (rawKey) => {
    return crypto
      .createHash('sha256')
      .update(rawKey)
      .digest('hex');
  }
};

module.exports = apiKeyService;
