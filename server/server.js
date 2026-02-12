import dotenv from 'dotenv';
import connectDB from './config/db.js';
import app from './app.js';

// Load env first so DB and app can use it
dotenv.config();

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`[Server] Running on port ${PORT}`);
    });
    return server;
  } catch (err) {
    console.error('[Server] Startup failed:', err.message);
    process.exit(1);
  }
};

start();

export default { start };
