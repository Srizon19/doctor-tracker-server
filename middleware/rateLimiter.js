import rateLimit from "express-rate-limit";

// Strict limiter for authentication endpoints

export const longinLimiter =  rateLimit({
    windowMs: 15*60*1000, //15 minutes
    max: 5,
    message: {
        message: 'Too many login attempts from this IP. Please try again after 15 minutes'
    },
    standardHeaders: true, //return rate limit info in the "RateLimit-*" headers
    legacyHeaders: false, // Disable 'X-RateLimit-*' headers
    skipSuccessfulRequests: true //Only count failed attempts (don't lock out successful logins)
});