// src/middleware/rateLimit.mjs
import rateLimit from 'express-rate-limit';

export const contactLimiter = rateLimit({
 windowMs: 1000, // 1 second
  max: 1,
  message: { message: 'Too many requests, please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user._id.toString(), // Per user
});