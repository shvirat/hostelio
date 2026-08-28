const ipRequestMap = new Map();

/**
 * Simple in-memory rate limiter middleware to prevent brute force and abuse on sensitive auth endpoints
 * @param {number} maxRequests Maximum allowed requests per window
 * @param {number} windowMs Window duration in milliseconds (default 15 mins)
 */
export const createRateLimiter = (maxRequests = 20, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown_client';
    const now = Date.now();

    let record = ipRequestMap.get(ip);
    if (!record || now > record.resetAt) {
      record = { count: 0, resetAt: now + windowMs };
    }

    record.count += 1;
    ipRequestMap.set(ip, record);

    if (record.count > maxRequests) {
      const waitSeconds = Math.ceil((record.resetAt - now) / 1000);
      return res.status(429).json({
        success: false,
        message: `Too many requests. Please wait ${waitSeconds} seconds before trying again.`,
        code: 'RATE_LIMIT_EXCEEDED',
      });
    }

    next();
  };
};
