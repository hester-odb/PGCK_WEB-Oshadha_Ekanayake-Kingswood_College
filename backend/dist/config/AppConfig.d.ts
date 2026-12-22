export interface AppConfigSnapshot {
    readonly port: number;
    readonly nodeEnv: string;
    readonly corsOrigin: string;
    readonly dataDir: string;
    readonly apiPrefix: string;
}
/**
 * Encapsulates runtime configuration with validated defaults and immutable getters.
 */
export declare class AppConfig {
    #private;
    constructor(env?: NodeJS.ProcessEnv);
    get port(): number;
    get nodeEnv(): string;
    get corsOrigin(): string;
    get dataDir(): string;
    get apiPrefix(): string;
    toSnapshot(): AppConfigSnapshot;
}
