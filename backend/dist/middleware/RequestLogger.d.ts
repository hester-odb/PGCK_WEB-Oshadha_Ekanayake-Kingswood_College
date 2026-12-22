import type { NextFunction, Request, Response } from 'express';
/**
 * Encapsulates concise structured HTTP request logging.
 */
export declare class RequestLogger {
    static log(req: Request, res: Response, next: NextFunction): void;
}
