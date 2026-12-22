import type { NextFunction, Request, Response } from 'express';
import { StatsService } from '../services/StatsService.js';
/**
 * Thin HTTP controller for live archive metrics.
 */
export declare class StatsController {
    #private;
    constructor(service: StatsService);
    summary: (_req: Request, res: Response, next: NextFunction) => Promise<void>;
}
