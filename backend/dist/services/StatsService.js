/**
 * Encapsulates live archive metrics aggregation.
 */
export class StatsService {
    #heritageRepository;
    #submissionRepository;
    constructor(heritageRepository, submissionRepository) {
        this.#heritageRepository = heritageRepository;
        this.#submissionRepository = submissionRepository;
    }
    async getStats() {
        const [entries, submissions] = await Promise.all([
            this.#heritageRepository.findAll(),
            this.#submissionRepository.findAll(),
        ]);
        const states = new Set();
        const byCategory = {
            craft: 0,
            folklore: 0,
            festival: 0,
            place: 0,
            tradition: 0,
        };
        let endangeredCount = 0;
        let vulnerableCount = 0;
        let thrivingCount = 0;
        let totalChapters = 0;
        for (const entry of entries) {
            states.add(entry.state);
            byCategory[entry.category] += 1;
            totalChapters += entry.chapters.length;
            if (entry.preservationStatus === 'endangered')
                endangeredCount += 1;
            if (entry.preservationStatus === 'vulnerable')
                vulnerableCount += 1;
            if (entry.preservationStatus === 'thriving')
                thrivingCount += 1;
        }
        return {
            totalEntries: entries.length,
            statesRepresented: states.size,
            endangeredCount,
            vulnerableCount,
            thrivingCount,
            totalSubmissions: submissions.length,
            approvedSubmissions: submissions.filter((s) => s.status === 'approved').length,
            pendingSubmissions: submissions.filter((s) => s.status === 'pending').length,
            totalChapters,
            byCategory,
        };
    }
}
//# sourceMappingURL=StatsService.js.map