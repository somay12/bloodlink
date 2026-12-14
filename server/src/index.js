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
    console.error(
      'Failed to start server:',
      process.env.NODE_ENV === 'production' ? 'Startup failed' : err.message
    );
    process.exit(1);
  }
};

start();
