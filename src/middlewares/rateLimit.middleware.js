const redisClient = require('../config/redis');

const rateLimitMiddleware = async (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const key = `rate_limit:${ip}`;

    try {
        const requests = await redisClient.incr(key);

        if (requests === 1) {
            await redisClient.expire(key, 60); // 1 minute window
        }

        if (requests > 10) {
            const ttl = await redisClient.ttl(key);
            res.set('X-RateLimit-Limit', '10');
            res.set('X-RateLimit-Remaining', '0');
            res.set('X-RateLimit-Reset', (Date.now() / 1000 + ttl).toString());
            return res.status(429).json({ error: 'Too Many Requests' });
        }

        res.set('X-RateLimit-Limit', '10');
        res.set('X-RateLimit-Remaining', (10 - requests).toString());
        // Reset isn't strictly easy to calculate exactly without TTL, but close enough.

        next();
    } catch (err) {
        console.error('Rate Limit Error:', err);
        // Fail open if Redis is down, or fail closed? Usually fail open for availability unless critical.
        // But for this task, let's just log and proceed or error.
        next();
    }
};

module.exports = rateLimitMiddleware;
