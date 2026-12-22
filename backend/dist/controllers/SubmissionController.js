import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
const createSubmissionSchema = z.object({
    title: z.string().min(3).max(90),
    subtitle: z.string().min(5).max(160),
    category: z.enum(['craft', 'folklore', 'festival', 'place', 'tradition']),
    state: z.string().min(2).max(60),
    region: z.enum([
        'North',
        'North Central',
        'North Western',
        'Central',
        'West',
        'East',
        'Uva',
        'Sabaragamuwa',
        'South',
    ]),
    era: z.string().min(2).max(60),
    preservationStatus: z.enum(['thriving', 'vulnerable', 'endangered']),
    story: z.string().min(40).max(4000),
    riskNotes: z.string().min(10).max(500),
    contributorName: z.string().min(2).max(80),
    contributorLocation: z.string().min(2).max(80),
});
const statusFilterSchema = z.enum(['pending', 'approved', 'rejected']).optional();
const reviewSchema = z.object({
    status: z.enum(['approved', 'rejected']),
});
/**
 * Thin HTTP controller for community preservation submissions & curator moderation.
 */
export class SubmissionController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    list = async (req, res, next) => {
        try {
            const status = statusFilterSchema.parse(req.query.status);
            const items = await this.#service.list(status);
            ApiResponse.ok(res, items, { total: items.length });
        }
        catch (error) {
            next(error);
        }
    };
    create = async (req, res, next) => {
        try {
            const payload = createSubmissionSchema.parse(req.body);
            const created = await this.#service.create(payload);
            ApiResponse.created(res, created);
        }
        catch (error) {
            next(error);
        }
    };
    review = async (req, res, next) => {
        try {
            const id = String(req.params.id ?? '').trim();
            const { status } = reviewSchema.parse(req.body);
            const result = await this.#service.review(id, status);
            ApiResponse.ok(res, result);
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=SubmissionController.js.map