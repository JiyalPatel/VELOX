import './config/env.js';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/database.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Attempt initial connection to MongoDB Atlas before initializing session store
    try {
      await connectDB();
    } catch (dbError) {
      console.warn('[Server] Initial MongoDB connection could not be established. Server will start and report status via /api/health:', dbError.message);
    }

    const app = createApp();

    // Start Express listener
    const server = app.listen(PORT, () => {
      console.log(`[Server] VELOX API server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(`[Server] Health check: http://localhost:${PORT}/api/health`);
    });

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDB();
        console.log('[Server] Process terminated cleanly.');
        process.exit(0);
      });

      // Force shutdown after timeout
      setTimeout(() => {
        console.error('[Server] Forced shutdown after timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Server] Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
