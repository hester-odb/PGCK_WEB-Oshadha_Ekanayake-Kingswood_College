/**
 * Encapsulates cultural timeline query logic.
 */
export class TimelineService {
    #repository;
    constructor(repository) {
        this.#repository = repository;
    }
    async listEvents(category) {
        return this.#repository.findAll(category);
    }
}
//# sourceMappingURL=TimelineService.js.map