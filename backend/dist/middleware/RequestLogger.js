/**
 * Encapsulates concise structured HTTP request logging.
 */
export class RequestLogger {
    static log(req, res, next) {
        const startedAt = Date.now();
        res.on('finish', () => {
            const durationMs = Date.now() - startedAt;
            console.info(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`);
        });
        next();
    }
}
//# sourceMappingURL=RequestLogger.js.map