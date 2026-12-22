import type { NextFunction, Request, Response } from 'express';
import { QuizService } from '../services/QuizService.js';
/**
 * Thin HTTP controller for interactive cultural heritage quiz endpoints.
 */
export declare class QuizController {
    #private;
    constructor(service: QuizService);
    questions: (req: Request, res: Response, next: NextFunction) => Promise<void>;
    score: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
