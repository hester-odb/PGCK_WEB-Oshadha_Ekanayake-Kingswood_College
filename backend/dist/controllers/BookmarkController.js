import { ApiResponse } from '../middleware/ApiResponse.js';
/**
 * Thin HTTP controller for client-scoped saved heritage collections.
 */
export class BookmarkController {
    #service;
    constructor(service) {
        this.#service = service;
    }
    list = async (req, res, next) => {
        try {
            const clientId = req.clientId ?? 'guest-default';
            const collection = await this.#service.getCollection(clientId);
            ApiResponse.ok(res, collection, { total: collection.slugs.length });
        }
        catch (error) {
            next(error);
        }
    };
    add = async (req, res, next) => {
        try {
            const clientId = req.clientId ?? 'guest-default';
            const slug = String(req.params.slug ?? '').trim();
            const slugs = await this.#service.add(clientId, slug);
            ApiResponse.ok(res, { slugs }, { total: slugs.length });
        }
        catch (error) {
            next(error);
        }
    };
    remove = async (req, res, next) => {
        try {
            const clientId = req.clientId ?? 'guest-default';
            const slug = String(req.params.slug ?? '').trim();
            const slugs = await this.#service.remove(clientId, slug);
            ApiResponse.ok(res, { slugs }, { total: slugs.length });
        }
        catch (error) {
            next(error);
        }
    };
}
//# sourceMappingURL=BookmarkController.js.map