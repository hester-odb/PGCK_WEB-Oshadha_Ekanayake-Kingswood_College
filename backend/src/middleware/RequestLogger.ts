import type { NextFunction, Request, Response } from 'express';

/**
 * Encapsulates concise structured HTTP request logging.
 */
export class RequestLogger {
  public static log(req: Request, res: Response, next: NextFunction): void {
    const startedAt = Date.now();
    res.on('finish', () => {
      const durationMs = Date.now() - startedAt;
      console.info(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`);
    });
    next();
  }
}
