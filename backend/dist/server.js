import { createApp } from './app.js';
import { AppConfig } from './config/AppConfig.js';
const config = new AppConfig();
const app = createApp(config);
const server = app.listen(config.port, () => {
    console.info(`[URUMAYA API] Running on http://localhost:${config.port}${config.apiPrefix} (${config.nodeEnv})`);
});
const shutdown = (signal) => {
    console.info(`[VIRASAT API] Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
        process.exit(0);
    });
};
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
//# sourceMappingURL=server.js.map