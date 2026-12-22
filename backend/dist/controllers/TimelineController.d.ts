import type { NextFunction, Request, Response } from 'express';
import { TimelineService } from '../services/TimelineService.js';
/**
 * Thin HTTP controller for cultural heritage timeline milestones.
 */
export declare class TimelineController {
    #private;
    constructor(service: TimelineService);
    list: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
