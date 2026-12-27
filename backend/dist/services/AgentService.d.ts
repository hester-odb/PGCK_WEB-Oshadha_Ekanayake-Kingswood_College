import { HeritageRepository } from '../repositories/HeritageRepository.js';
import { TimelineRepository } from '../repositories/TimelineRepository.js';
export type AgentActionType = 'navigate' | 'bookmark' | 'narrate';
export interface AgentAction {
    readonly label: string;
    readonly type: AgentActionType;
    readonly target: string;
    readonly slug?: string;
}
export interface AgentChatInput {
    readonly message: string;
    readonly currentPath?: string;
}
export interface AgentChatReply {
    readonly reply: string;
    readonly toolsUsed: readonly string[];
    readonly actions: readonly AgentAction[];
    readonly suggestions: readonly string[];
    readonly source: 'gemini' | 'archive-rag';
}
/**
 * Encapsulates the URUMAYA Heritage AI Guide ("Kala").
 * Performs grounded archive retrieval, intent detection, action planning,
 * and optional Gemini API generation when GEMINI_API_KEY is configured.
 */
export declare class AgentService {
    #private;
    constructor(heritageRepository: HeritageRepository, timelineRepository: TimelineRepository, geminiApiKey?: string | undefined);
    respond(input: AgentChatInput): Promise<AgentChatReply>;
}
