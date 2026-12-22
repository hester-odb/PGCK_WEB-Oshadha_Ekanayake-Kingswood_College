import path from 'node:path';
import type { CommunitySubmission, SubmissionStatus } from '../domain/entities/types.js';
import { JsonDataStore } from './JsonDataStore.js';

/**
 * Encapsulates persistence for community heritage preservation submissions.
 */
export class SubmissionRepository {
  readonly #store: JsonDataStore<CommunitySubmission[]>;

  constructor(dataDir: string) {
    this.#store = new JsonDataStore<CommunitySubmission[]>(
      path.join(dataDir, 'submissions.json'),
      () => [],
    );
  }

  public async findAll(status?: SubmissionStatus): Promise<CommunitySubmission[]> {
    const items = await this.#store.read();
    const filtered = status ? items.filter((item) => item.status === status) : items;
    return filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  public async findById(id: string): Promise<CommunitySubmission | null> {
    const items = await this.#store.read();
    return items.find((item) => item.id === id) ?? null;
  }

  public async create(submission: CommunitySubmission): Promise<CommunitySubmission> {
    await this.#store.update((current) => [submission, ...current]);
    return structuredClone(submission);
  }

  public async updateStatus(
    id: string,
    status: SubmissionStatus,
    promotedSlug?: string,
  ): Promise<CommunitySubmission | null> {
    let updated: CommunitySubmission | null = null;
    await this.#store.update((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        updated = {
          ...item,
          status,
          ...(promotedSlug ? { promotedSlug } : {}),
        };
        return updated;
      }),
    );
    return updated;
  }
}
