/**
 * Encapsulated generic JSON persistence adapter.
 * Hides filesystem I/O, atomic temp-file writes, and deep-cloned in-memory caching.
 */
export declare class JsonDataStore<T> {
    #private;
    constructor(filePath: string, fallbackFactory: () => T);
    read(): Promise<T>;
    update(mutator: (current: T) => T | Promise<T>): Promise<T>;
}
