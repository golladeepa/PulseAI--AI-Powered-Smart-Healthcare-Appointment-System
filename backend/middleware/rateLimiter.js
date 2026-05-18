const { RateLimiterMemory } = require('rate-limiter-flexible');

// General API rate limiter: 100 requests per minute
const apiRateLimiter = new RateLimiterMemory({
  points: 100,
  duration: 60,
});

// Strict limiter for auth: 10 attempts per 15 min
const authRateLimiter = new RateLimiterMemory({
  points: 10,
  duration: 15 * 60,
});

const apiLimiter = async (req, res, next) => {
  try {
    await apiRateLimiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({
      success: false,
      message: 'Too many requests. Please try again in a minute.',
    });
  }
};

const authLimiter = async (req, res, next) => {
  try {
    await authRateLimiter.consume(req.ip);
    next();
  } catch {
    res.status(429).json({
      success: false,
      message: 'Too many login attempts. Please try again in 15 minutes.',
    });
  }
};

module.exports = { apiLimiter, authLimiter };
