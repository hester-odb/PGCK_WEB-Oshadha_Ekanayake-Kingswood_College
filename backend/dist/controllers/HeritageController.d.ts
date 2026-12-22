import type { NextFunction, Request, Response } from 'express';
import { HeritageService } from '../services/HeritageService.js';
/**
 * Thin HTTP controller for heritage archive endpoints.
 */
export declare class HeritageController {
    #private;
    constructor(service: HeritageService);
    list: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    featured: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    regions: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
    detail: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
