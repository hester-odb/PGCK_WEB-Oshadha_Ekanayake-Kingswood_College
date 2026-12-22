import type { NextFunction, Request, Response } from 'express';
/**
 * Encapsulates centralized Express error handling and 404 fallback routing.
 */
export declare class ErrorHandler {
    static notFound: (req: Request, _res: Response, next: NextFunction) => void;
    static handle: (err: unknown, _req: Request, res: Response, _next: NextFunction) => void;
}
