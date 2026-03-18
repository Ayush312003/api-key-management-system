/**
 * In-memory store for rate limiting.
 * Key: API Key (String)
 * Value: { count: Number, windowStart: Number (Timestamp) }
 */
const rateLimitStore = new Map();

/**
 * In-memory rate limiter middleware using a Fixed Window algorithm.
 * 
 * @param {number} maxRequests - Maximum number of requests allowed within the window.
 * @param {number} windowMs - The time window in milliseconds (e.g. 60000 for 1 minute).
 */
const rateLimiter = (maxRequests = 100, windowMs = 60 * 1000) => {
  return (req, res, next) => {
    // 1. Identify the caller. We use the raw API key from the header.
    // If there's no API key, we fallback to their IP address to prevent abuse.
    const identifier = req.header('x-api-key') || req.ip;

    const currentTime = Date.now();

    // 2. Check if the user is already in our store
    if (!rateLimitStore.has(identifier)) {
      // First time we've seen this user in this window
      rateLimitStore.set(identifier, {
        count: 1,
        windowStart: currentTime
      });
      
      // Calculate remaining requests and reset time for headers
      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', maxRequests - 1);
      res.setHeader('X-RateLimit-Reset', new Date(currentTime + windowMs).toISOString());
      
      return next();
    }

    // 3. User exists in store. Get their current rate limit data.
    const record = rateLimitStore.get(identifier);

    // 4. Check if the current time has exceeded their fixed window
    if (currentTime - record.windowStart >= windowMs) {
      // The window has passed! Reset their count to 1 and start a new window.
      rateLimitStore.set(identifier, {
        count: 1,
        windowStart: currentTime
      });

      res.setHeader('X-RateLimit-Limit', maxRequests);
      res.setHeader('X-RateLimit-Remaining', maxRequests - 1);
      res.setHeader('X-RateLimit-Reset', new Date(currentTime + windowMs).toISOString());
      
      return next();
    }

    // 5. The user is still within their current time window. 
    // Increment their request count.
    record.count += 1;
    rateLimitStore.set(identifier, record);

    // Calculate time remaining in the current window
    const resetTime = new Date(record.windowStart + windowMs).toISOString();
    const remainingRequests = Math.max(0, maxRequests - record.count);

    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', remainingRequests);
    res.setHeader('X-RateLimit-Reset', resetTime);

    // 6. Check if they have exceeded the maximum allowed requests
    if (record.count > maxRequests) {
      return res.status(429).json({
        success: false,
        error: `Too many requests. Please try again after ${resetTime}`
      });
    }

    // 7. Limit not reached. Proceed to the next middleware or controller.
    next();
  };
};

module.exports = { rateLimiter };
