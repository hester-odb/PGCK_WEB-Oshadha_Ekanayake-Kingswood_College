import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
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
    #service;
    constructor(service) {
        this.#service = service;
    }
    list = async (req, res, next) => {
        try {
            const filter = heritageQuerySchema.parse(req.query);
            const entries = await this.#service.listEntries(filter);
            ApiResponse.ok(res, entries, { total: entries.length });
        }
        catch (error) {
            next(error);
        }
    };
    featured = async (req, res, next) => {
        try {
            const limitParam = typeof req.query.limit === 'string' ? Number.parseInt(req.query.limit, 10) : 4;
            const limit = Number.isFinite(limitParam) && limitParam > 0 ? Math.min(limitParam, 10) : 4;
            const entries = await this.#service.getFeatured(limit);
            ApiResponse.ok(res, entries, { total: entries.length });
        }
        catch (error) {
            next(error);
        }
    };
    regions = async (_req, res, next) => {
        try {
            const regions = await this.#service.getRegionSummaries();
            ApiResponse.ok(res, regions, { total: regions.length });
        }
        catch (error) {
            next(error);
        }
    };
    detail = async (req, res, next) => {
        try {
            const slug = String(req.params.slug ?? '').trim();
            const payload = await this.#service.getBySlug(slug);
            ApiResponse.ok(res, payload);
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=HeritageController.js.map