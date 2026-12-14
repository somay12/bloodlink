import connectDB from './config/db.js';
import createApp from './app.js';
import validateEnv from './config/env.js';

const PORT = process.env.PORT || 5001;

const start = async () => {
  try {
    validateEnv();
    await connectDB();
    createApp().listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    const redact = (value) => {
      if (typeof value !== 'string') return value;
      const uri = process.env.MONGO_URI;
      return uri ? value.split(uri).join('[REDACTED_MONGO_URI]') : value;
    };
    console.error('Failed to start server:', redact(err && err.message), redact(err && err.stack));
    process.exit(1);
  }
};

start();
