import type { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../middleware/ApiResponse.js';
import { StatsService } from '../services/StatsService.js';

/**
 * Thin HTTP controller for live archive metrics.
 */
export class StatsController {
  readonly #service: StatsService;

  constructor(service: StatsService) {
    this.#service = service;
  }

  public summary = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stats = await this.#service.getStats();
      ApiResponse.ok(res, stats);
    } catch (error) {
      next(error);
    }
  };
}
