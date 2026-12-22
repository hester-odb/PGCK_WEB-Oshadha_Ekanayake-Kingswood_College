import type { NextFunction, Request, Response } from 'express';

const CLIENT_ID_PATTERN = /^[a-zA-Z0-9_-]{6,64}$/;

export interface RequestWithClient extends Request {
  clientId?: string;
}

/**
 * Encapsulates guest client identification via the X-Client-Id header.
 */
export class ClientIdentityMiddleware {
  public static resolve(req: RequestWithClient, _res: Response, next: NextFunction): void {
    const rawHeader = req.header('x-client-id')?.trim();
    req.clientId = rawHeader && CLIENT_ID_PATTERN.test(rawHeader) ? rawHeader : 'guest-default';
    next();
  }
}
