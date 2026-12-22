import type { NextFunction, Request, Response } from 'express';
export interface RequestWithClient extends Request {
    clientId?: string;
}
/**
 * Encapsulates guest client identification via the X-Client-Id header.
 */
export declare class ClientIdentityMiddleware {
    static resolve(req: RequestWithClient, _res: Response, next: NextFunction): void;
}
