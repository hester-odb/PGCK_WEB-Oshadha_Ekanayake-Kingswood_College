import { z } from 'zod';
import { ApiResponse } from '../middleware/ApiResponse.js';
const chatSchema = z.object({
    message: z.string().min(1).max(600),
    currentPath: z.string().max(120).optional(),
});
/**
 * Thin HTTP controller for the URUMAYA Heritage AI Guide agent.
 */
export class AgentController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    chat = async (req, res, next) => {
        try {
            const payload = chatSchema.parse(req.body);
            const reply = await this.#service.respond(payload);
            ApiResponse.ok(res, reply);
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=AgentController.js.map