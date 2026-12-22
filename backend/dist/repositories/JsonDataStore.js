import fs from 'node:fs/promises';
import path from 'node:path';
/**
 * Encapsulated generic JSON persistence adapter.
 * Hides filesystem I/O, atomic temp-file writes, and deep-cloned in-memory caching.
 */
export class JsonDataStore {
    #filePath;
    #fallbackFactory;
    #cache = null;
    #writeChain = Promise.resolve();
    constructor(filePath, fallbackFactory) {
        this.#filePath = filePath;
        this.#fallbackFactory = fallbackFactory;
    }
    async read() {
        if (this.#cache === null) {
            await this.#loadFromDisk();
        }
        return structuredClone(this.#cache);
    }
    async update(mutator) {
        let result;
        const operation = this.#writeChain.then(async () => {
            if (this.#cache === null) {
                await this.#loadFromDisk();
            }
            const workingCopy = structuredClone(this.#cache);
            const nextValue = await mutator(workingCopy);
            await this.#writeAtomically(nextValue);
            this.#cache = structuredClone(nextValue);
            result = structuredClone(nextValue);
        });
        this.#writeChain = operation.catch(() => undefined);
        await operation;
        return result;
    }
    async #loadFromDisk() {
        try {
            const raw = await fs.readFile(this.#filePath, 'utf-8');
            this.#cache = JSON.parse(raw);
        }
        catch (error) {
            const code = error.code;
            if (code === 'ENOENT') {
                const initial = this.#fallbackFactory();
                await this.#writeAtomically(initial);
                this.#cache = structuredClone(initial);
                return;
            }
            throw error;
        }
    }
    async #writeAtomically(data) {
        const dir = path.dirname(this.#filePath);
        await fs.mkdir(dir, { recursive: true });
        const tempPath = `${this.#filePath}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
        await fs.rename(tempPath, this.#filePath);
    }
}
//# sourceMappingURL=JsonDataStore.js.map