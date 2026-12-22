import type {
  HeritageEntry,
  HeritageQueryFilter,
  RegionSummary,
} from '../domain/entities/types.js';
import { NotFoundError } from '../domain/errors/AppError.js';
import { HeritageRepository } from '../repositories/HeritageRepository.js';

export interface HeritageDetailPayload {
  readonly entry: HeritageEntry;
  readonly related: readonly HeritageEntry[];
}

/**
 * Encapsulates heritage archive business logic, regional aggregation, and story lookup.
 */
export class HeritageService {
  readonly #repository: HeritageRepository;

  constructor(repository: HeritageRepository) {
    this.#repository = repository;
  }

  public async listEntries(filter: HeritageQueryFilter): Promise<HeritageEntry[]> {
    return this.#repository.findAll(filter);
  }

  public async getFeatured(limit = 4): Promise<HeritageEntry[]> {
    return this.#repository.findFeatured(limit);
  }

  public async getBySlug(slug: string): Promise<HeritageDetailPayload> {
    const entry = await this.#repository.findBySlug(slug);
    if (!entry) {
      throw new NotFoundError('Heritage story', slug);
    }
    const related = await this.#repository.findRelated(entry, 3);
    return { entry, related };
  }

  public async getRegionSummaries(): Promise<RegionSummary[]> {
    const entries = await this.#repository.findAll({ sort: 'risk' });
    const grouped = new Map<string, HeritageEntry[]>();

    for (const entry of entries) {
      const list = grouped.get(entry.region) ?? [];
      list.push(entry);
      grouped.set(entry.region, list);
    }

    return Array.from(grouped.entries())
      .map(([region, items]) => {
        const states = Array.from(new Set(items.map((item) => item.state))).sort();
        const endangeredCount = items.filter(
          (item) => item.preservationStatus === 'endangered',
        ).length;
        return {
          region,
          states,
          count: items.length,
          endangeredCount,
          highlights: items.slice(0, 3).map((item) => item.title),
          entries: items.map((item) => ({
            slug: item.slug,
            title: item.title,
            category: item.category,
            state: item.state,
            preservationStatus: item.preservationStatus,
            imageUrl: item.imageUrl,
            coordinates: item.coordinates,
          })),
        };
      })
      .sort((a, b) => b.count - a.count);
  }
}
