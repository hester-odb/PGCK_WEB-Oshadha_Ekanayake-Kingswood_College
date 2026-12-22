/**
 * Encapsulates client-scoped saved collection bookmarks.
 */
export declare class BookmarkRepository {
    #private;
    constructor(dataDir: string);
    getSlugs(clientId: string): Promise<string[]>;
    add(clientId: string, slug: string): Promise<string[]>;
    remove(clientId: string, slug: string): Promise<string[]>;
}
