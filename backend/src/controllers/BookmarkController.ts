import type { NextFunction, Response } from 'express';
import { ApiResponse } from '../middleware/ApiResponse.js';
import type { RequestWithClient } from '../middleware/ClientIdentity.js';
import { BookmarkService } from '../services/BookmarkService.js';

/**
 * Thin HTTP controller for client-scoped saved heritage collections.
 */
export class BookmarkController {
  readonly #service: BookmarkService;

  constructor(service: BookmarkService) {
    this.#service = service;
  }

  public list = async (
    req: RequestWithClient,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const clientId = req.clientId ?? 'guest-default';
      const collection = await this.#service.getCollection(clientId);
      ApiResponse.ok(res, collection, { total: collection.slugs.length });
    } catch (error) {
      next(error);
    }
  };

  public add = async (
    req: RequestWithClient,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const clientId = req.clientId ?? 'guest-default';
      const slug = String(req.params.slug ?? '').trim();
      const slugs = await this.#service.add(clientId, slug);
      ApiResponse.ok(res, { slugs }, { total: slugs.length });
    } catch (error) {
      next(error);
    }
  };

  public remove = async (
    req: RequestWithClient,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const clientId = req.clientId ?? 'guest-default';
      const slug = String(req.params.slug ?? '').trim();
      const slugs = await this.#service.remove(clientId, slug);
      ApiResponse.ok(res, { slugs }, { total: slugs.length });
    } catch (error) {
      next(error);
    }
  };
}
