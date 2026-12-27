import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
import { AgentService } from '../services/AgentService.js';

const chatSchema = z.object({
  message: z.string().min(1).max(600),
  currentPath: z.string().max(120).optional(),
});

/**
 * Thin HTTP controller for the URUMAYA Heritage AI Guide agent.
 */
export class AgentController {
  readonly #service: AgentService;

  constructor(service: AgentService) {
    this.#service = service;
  }

  public chat = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const payload = chatSchema.parse(req.body);
      const reply = await this.#service.respond(payload);
      ApiResponse.ok(res, reply);
    } catch (error) {
      next(error);
    }
  };
}
