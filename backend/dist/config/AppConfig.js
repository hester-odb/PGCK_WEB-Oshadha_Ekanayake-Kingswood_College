import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
/**
 * Encapsulates runtime configuration with validated defaults and immutable getters.
 */
export class AppConfig {
    #port;
    #nodeEnv;
    #corsOrigin;
    #dataDir;
    #apiPrefix;
    constructor(env = process.env) {
        const parsedPort = Number.parseInt(env.PORT ?? '4000', 10);
        this.#port = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort < 65536 ? parsedPort : 4000;
        this.#nodeEnv = env.NODE_ENV ?? 'development';
        this.#corsOrigin = env.CORS_ORIGIN ?? '*';
        this.#dataDir = env.DATA_DIR ?? this.#resolveDefaultDataDir();
        this.#apiPrefix = '/api/v1';
    }
    #resolveDefaultDataDir() {
        const currentDir = path.dirname(fileURLToPath(import.meta.url));
        const adjacentData = path.resolve(currentDir, '../data');
        if (fs.existsSync(adjacentData))
            return adjacentData;
        return path.resolve(currentDir, '../../src/data');
    }
    get port() {
        return this.#port;
    }
    get nodeEnv() {
        return this.#nodeEnv;
    }
    get corsOrigin() {
        return this.#corsOrigin;
    }
    get dataDir() {
        return this.#dataDir;
    }
    get apiPrefix() {
        return this.#apiPrefix;
    }
    toSnapshot() {
        return Object.freeze({
            port: this.#port,
            nodeEnv: this.#nodeEnv,
            corsOrigin: this.#corsOrigin,
            dataDir: this.#dataDir,
            apiPrefix: this.#apiPrefix,
        });
    }
}
//# sourceMappingURL=AppConfig.js.map