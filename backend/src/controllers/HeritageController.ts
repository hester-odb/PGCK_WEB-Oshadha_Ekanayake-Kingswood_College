import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
import { HeritageService } from '../services/HeritageService.js';

const heritageQuerySchema = z.object({
  category: z.enum(['craft', 'folklore', 'festival', 'place', 'tradition']).optional(),
  state: z.string().max(64).optional(),
  region: z.string().max(64).optional(),
  status: z.enum(['thriving', 'vulnerable', 'endangered']).optional(),
  search: z.string().max(100).optional(),
  sort: z.enum(['title', 'oldest', 'newest', 'risk']).optional(),
});

/**
 * Thin HTTP controller for heritage archive endpoints.
 */
export class HeritageController {
  readonly #service: HeritageService;

  constructor(service: HeritageService) {
    this.#service = service;
  }

  public list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const filter = heritageQuerySchema.parse(req.query);
      const entries = await this.#service.listEntries(filter);
      ApiResponse.ok(res, entries, { total: entries.length });
    } catch (error) {
      next(error);
    }
  };

  public featured = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const limitParam = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 4;
      const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 10) : 4;
      const entries = await this.#service.getFeatured(limit);
      ApiResponse.ok(res, entries, { total: entries.length });
    } catch (error) {
      next(error);
    }
  };

  public regions = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const regions = await this.#service.getRegionSummaries();
      ApiResponse.ok(res, regions, { total: regions.length });
    } catch (error) {
      next(error);
    }
  };

  public detail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const slug = String(req.params.slug ?? '').trim();
      const payload = await this.#service.getBySlug(slug);
      ApiResponse.ok(res, payload);
    } catch (error) {
      next(error);
    }
  };
}
