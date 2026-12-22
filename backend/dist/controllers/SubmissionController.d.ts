import type { NextFunction, Request, Response } from 'express';
import { SubmissionService } from '../services/SubmissionService.js';
/**
 * Thin HTTP controller for community preservation submissions & curator moderation.
 */
export declare class SubmissionController {
    #private;
    constructor(service: SubmissionService);
    list: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    create: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    review: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
