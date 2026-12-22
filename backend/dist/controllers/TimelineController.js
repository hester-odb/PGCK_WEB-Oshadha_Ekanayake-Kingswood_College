import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
const categorySchema = z.enum(['craft', 'folklore', 'festival', 'place', 'tradition']).optional();
/**
 * Thin HTTP controller for cultural heritage timeline milestones.
 */
export class TimelineController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    list = async (req, res, next) => {
        try {
            const category = categorySchema.parse(req.query.category);
            const events = await this.#service.listEvents(category);
            ApiResponse.ok(res, events, { total: events.length });
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=TimelineController.js.map