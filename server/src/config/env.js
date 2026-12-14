import 'dotenv/config';

const isPlaceholderSecret = (secret) =>
  /^(replace|your_|placeholder|changeme|change-me|example|dummy|secret)/i.test(secret.trim());

const withCause = (message, err) => {
  const detail = err && err.message ? err.message : String(err || 'unknown error');
  const error = new Error(`${message}: ${detail}`);
  error.cause = err;
  return error;
};

const validateEnv = (env = process.env) => {
  const missing = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'].filter(
    (key) => !env[key]?.trim()
  );
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  let clientUrl;
  try {
    clientUrl = new URL(env.CLIENT_URL);
  } catch (err) {
    throw withCause('CLIENT_URL must be a valid URL', err);
  }

  if (!['http:', 'https:'].includes(clientUrl.protocol)) {
    throw new Error('CLIENT_URL must use HTTP or HTTPS');
  }

  if (env.NODE_ENV === 'production') {
    const secret = env.JWT_SECRET.trim();
    if (secret.length < 32 || isPlaceholderSecret(secret)) {
      throw new Error('JWT_SECRET must be at least 32 characters and not a placeholder in production');
    }
  }

  return {
    mongoUri: env.MONGO_URI,
    jwtSecret: env.JWT_SECRET,
    clientUrl: clientUrl.origin,
  };
};

export default validateEnv;
