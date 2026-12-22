import { ApiResponse } from '../middleware/ApiResponse.js';
/**
 * Thin HTTP controller for live archive metrics.
 */
export class StatsController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    summary = async (_req, res, next) => {
        try {
            const stats = await this.#service.getStats();
            ApiResponse.ok(res, stats);
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=StatsController.js.map