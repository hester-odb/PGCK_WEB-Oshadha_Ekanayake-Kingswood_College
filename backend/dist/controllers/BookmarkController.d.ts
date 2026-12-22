import type { NextFunction, Response } from 'express';
import type { RequestWithClient } from '../middleware/ClientIdentity.js';
import { BookmarkService } from '../services/BookmarkService.js';
/**
 * Thin HTTP controller for client-scoped saved heritage collections.
 */
export declare class BookmarkController {
    #private;
    constructor(service: BookmarkService);
    list: (req: RequestWithClient, res: Response, next: NextFunction) => Promise<void>;
    add: (req: RequestWithClient, res: Response, next: NextFunction) => Promise<void>;
    remove: (req: RequestWithClient, res: Response, next: NextFunction) => Promise<void>;
}
