import path from 'node:path';
import type {
  HeritageEntry,
  HeritageQueryFilter,
  PreservationStatus,
} from '../domain/entities/types.js';
import { JsonDataStore } from './JsonDataStore.js';

const RISK_RANK: Record<PreservationStatus, number> = {
  endangered: 0,
  vulnerable: 1,
  thriving: 2,
};

/**
 * Encapsulates persistence and querying for curated and community-promoted heritage entries.
 */
export class HeritageRepository {
  readonly #store: JsonDataStore<HeritageEntry[]>;

  constructor(dataDir: string) {
    this.#store = new JsonDataStore<HeritageEntry[]>(
      path.join(dataDir, 'heritage.json'),
      () => [],
    );
  }

  public async findAll(filter: HeritageQueryFilter = {}): Promise<HeritageEntry[]> {
    const entries = await this.#store.read();
    const normalizedSearch = filter.search?.trim().toLowerCase();
    const normalizedState = filter.state?.trim().toLowerCase();
    const normalizedRegion = filter.region?.trim().toLowerCase();

    const filtered = entries.filter((entry) => {
      if (filter.category && entry.category !== filter.category) return false;
      if (filter.status && entry.preservationStatus !== filter.status) return false;
      if (normalizedState && entry.state.toLowerCase() !== normalizedState) return false;
      if (normalizedRegion && entry.region.toLowerCase() !== normalizedRegion) return false;
      if (normalizedSearch) {
        const haystack = [
          entry.title,
          entry.subtitle,
          entry.summary,
          entry.state,
          entry.region,
          entry.era,
          ...entry.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedSearch)) return false;
      }
      return true;
    });

    return this.#sortEntries(filtered, filter.sort);
  }

  public async findFeatured(limit = 4): Promise<HeritageEntry[]> {
    const entries = await this.#store.read();
    const featured = entries.filter((entry) => entry.featured);
    return featured.slice(0, limit);
  }

  public async findBySlug(slug: string): Promise<HeritageEntry | null> {
    const entries = await this.#store.read();
    return entries.find((entry) => entry.slug === slug) ?? null;
  }

  public async findRelated(entry: HeritageEntry, limit = 3): Promise<HeritageEntry[]> {
    const entries = await this.#store.read();
    return entries
      .filter((candidate) => candidate.slug !== entry.slug)
      .map((candidate) => ({
        candidate,
        score:
          (candidate.category === entry.category ? 3 : 0) +
          (candidate.region === entry.region ? 2 : 0) +
          candidate.tags.filter((tag) => entry.tags.includes(tag)).length,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((item) => item.candidate);
  }

  public async exists(slug: string): Promise<boolean> {
    const entries = await this.#store.read();
    return entries.some((entry) => entry.slug === slug);
  }

  public async add(entry: HeritageEntry): Promise<HeritageEntry> {
    await this.#store.update((current) => [entry, ...current]);
    return structuredClone(entry);
  }

  #sortEntries(
    entries: HeritageEntry[],
    sort: HeritageQueryFilter['sort'] = 'risk',
  ): HeritageEntry[] {
    const copy = [...entries];
    switch (sort) {
      case 'title':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'oldest':
        return copy.sort((a, b) => a.periodYear - b.periodYear);
      case 'newest':
        return copy.sort((a, b) => b.periodYear - a.periodYear);
      case 'risk':
      default:
        return copy.sort((a, b) => {
          const rankDiff = RISK_RANK[a.preservationStatus] - RISK_RANK[b.preservationStatus];
          return rankDiff !== 0 ? rankDiff : a.preservationScore - b.preservationScore;
        });
    }
  }
}
