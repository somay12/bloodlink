import rateLimit from 'express-rate-limit';

const isProduction = process.env.NODE_ENV === 'production';
const windowMs = 15 * 60 * 1000;
const authMax = isProduction ? 20 : 100;

const rateLimitHandler = (req, res, next, options) => {
  res.status(options.statusCode).json({
    success: false,
    data: null,
    message: 'Too many requests, please try again later.',
  });
};

const baseOptions = {
  windowMs,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
};

const generalApiLimiter = rateLimit({
  ...baseOptions,
  max: isProduction ? 300 : 1000,
});

const loginLimiter = rateLimit({
  ...baseOptions,
  max: authMax,
  skipSuccessfulRequests: true,
});

const registerLimiter = rateLimit({
  ...baseOptions,
  max: authMax,
});

export { generalApiLimiter, loginLimiter, registerLimiter };
