import type { NextFunction, Request, Response } from 'express';
import { AgentService } from '../services/AgentService.js';
/**
 * Thin HTTP controller for the URUMAYA Heritage AI Guide agent.
 */
export declare class AgentController {
    #private;
    constructor(service: AgentService);
    chat: (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
