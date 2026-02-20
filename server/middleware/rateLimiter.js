// Simple in-memory rate limiter (for production, use Redis)
const rateLimit = {};

const rateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // Max requests per windowMs
    message = 'Too many requests, please try again later',
    keyGenerator = (req) => req.ip
  } = options;

  return (req, res, next) => {
    const key = keyGenerator(req);
    const now = Date.now();

    if (!rateLimit[key]) {
      rateLimit[key] = {
        count: 1,
        resetTime: now + windowMs
      };
      return next();
    }

    // Reset if window has passed
    if (now > rateLimit[key].resetTime) {
      rateLimit[key] = {
        count: 1,
        resetTime: now + windowMs
      };
      return next();
    }

    // Increment count
    rateLimit[key].count++;

    // Check if limit exceeded
    if (rateLimit[key].count > max) {
      const retryAfter = Math.ceil((rateLimit[key].resetTime - now) / 1000);
      res.set('Retry-After', retryAfter);
      return res.status(429).json({
        success: false,
        error: message,
        retryAfter
      });
    }

    next();
  };
};

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  Object.keys(rateLimit).forEach(key => {
    if (now > rateLimit[key].resetTime) {
      delete rateLimit[key];
    }
  });
}, 60 * 60 * 1000); // Cleanup every hour

module.exports = rateLimiter;
