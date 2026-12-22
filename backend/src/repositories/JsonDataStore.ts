import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Encapsulated generic JSON persistence adapter.
 * Hides filesystem I/O, atomic temp-file writes, and deep-cloned in-memory caching.
 */
export class JsonDataStore<T> {
  readonly #filePath: string;
  readonly #fallbackFactory: () => T;
  #cache: T | null = null;
  #writeChain: Promise<void> = Promise.resolve();

  constructor(filePath: string, fallbackFactory: () => T) {
    this.#filePath = filePath;
    this.#fallbackFactory = fallbackFactory;
  }

  public async read(): Promise<T> {
    if (this.#cache === null) {
      await this.#loadFromDisk();
    }
    return structuredClone(this.#cache as T);
  }

  public async update(mutator: (current: T) => T | Promise<T>): Promise<T> {
    let result!: T;
    const operation = this.#writeChain.then(async () => {
      if (this.#cache === null) {
        await this.#loadFromDisk();
      }
      const workingCopy = structuredClone(this.#cache as T);
      const nextValue = await mutator(workingCopy);
      await this.#writeAtomically(nextValue);
      this.#cache = structuredClone(nextValue);
      result = structuredClone(nextValue);
    });
    this.#writeChain = operation.catch(() => undefined);
    await operation;
    return result;
  }

  async #loadFromDisk(): Promise<void> {
    try {
      const raw = await fs.readFile(this.#filePath, 'utf-8');
      this.#cache = JSON.parse(raw) as T;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'ENOENT') {
        const initial = this.#fallbackFactory();
        await this.#writeAtomically(initial);
        this.#cache = structuredClone(initial);
        return;
      }
      throw error;
    }
  }

  async #writeAtomically(data: T): Promise<void> {
    const dir = path.dirname(this.#filePath);
    await fs.mkdir(dir, { recursive: true });
    const tempPath = `${this.#filePath}.${process.pid}.${Date.now()}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tempPath, this.#filePath);
  }
}
