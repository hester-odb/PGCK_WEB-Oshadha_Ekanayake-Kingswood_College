import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
import { TimelineService } from '../services/TimelineService.js';

const categorySchema = z.enum(['craft', 'folklore', 'festival', 'place', 'tradition']).optional();

/**
 * Thin HTTP controller for cultural heritage timeline milestones.
 */
export class TimelineController {
  readonly #service: TimelineService;

  constructor(service: TimelineService) {
    this.#service = service;
  }

  public list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const category = categorySchema.parse(req.query.category);
      const events = await this.#service.listEvents(category);
      ApiResponse.ok(res, events, { total: events.length });
    } catch (error) {
      next(error);
    }
  };
}
