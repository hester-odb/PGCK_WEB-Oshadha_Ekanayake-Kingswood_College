import type { HeritageCategory, HeritageEntry } from '../domain/entities/types.js';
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

const PROVINCE_KEYWORDS: Record<string, string> = {
  central: 'Central',
  kandy: 'Central',
  matale: 'Central',
  sigiriya: 'Central',
  south: 'South',
  southern: 'South',
  galle: 'South',
  ambalangoda: 'South',
  weligama: 'South',
  north: 'North',
  northern: 'North',
  jaffna: 'North',
  nallur: 'North',
  anuradhapura: 'North Central',
  'north central': 'North Central',
  uva: 'Uva',
  badulla: 'Uva',
  ratnapura: 'Uva',
};

const CATEGORY_KEYWORDS: Record<string, HeritageCategory> = {
  craft: 'craft',
  crafts: 'craft',
  mask: 'craft',
  masks: 'craft',
  lace: 'craft',
  beeralu: 'craft',
  weaving: 'craft',
  loom: 'craft',
  dumbara: 'craft',
  festival: 'festival',
  festivals: 'festival',
  perahera: 'festival',
  kovil: 'festival',
  folklore: 'folklore',
  song: 'folklore',
  songs: 'folklore',
  poem: 'folklore',
  kavi: 'folklore',
  place: 'place',
  places: 'place',
  fort: 'place',
  rock: 'place',
  stupa: 'place',
  tank: 'place',
  wewa: 'place',
  dance: 'tradition',
  dancer: 'tradition',
  tradition: 'tradition',
  ritual: 'tradition',
};

/**
 * Encapsulates the URUMAYA Heritage AI Guide ("Kala").
 * Performs grounded archive retrieval, intent detection, action planning,
 * and optional Gemini API generation when GEMINI_API_KEY is configured.
 */
export class AgentService {
  readonly #heritageRepository: HeritageRepository;
  readonly #timelineRepository: TimelineRepository;
  readonly #geminiApiKey?: string;

  constructor(
    heritageRepository: HeritageRepository,
    timelineRepository: TimelineRepository,
    geminiApiKey: string | undefined = process.env.GEMINI_API_KEY,
  ) {
    this.#heritageRepository = heritageRepository;
    this.#timelineRepository = timelineRepository;
    this.#geminiApiKey = geminiApiKey?.trim() || undefined;
  }

  public async respond(input: AgentChatInput): Promise<AgentChatReply> {
    const query = input.message.trim();
    const lower = query.toLowerCase();
    const entries = await this.#heritageRepository.findAll({ sort: 'risk' });
    const toolsUsed: string[] = [];
    const actions: AgentAction[] = [];

    // 1. Score matching entries via keyword retrieval
    const matched = this.#searchEntries(entries, lower);
    if (matched.length > 0) {
      toolsUsed.push('Archive Search');
    }

    // 2. Build deterministic grounded response + agentic actions
    const fallback = await this.#buildGroundedReply(query, lower, entries, matched, toolsUsed, actions);

    // 3. Optionally upgrade reply text with live Gemini API when configured
    if (this.#geminiApiKey) {
      const llmReply = await this.#tryGeminiReply(query, matched.length > 0 ? matched : entries.slice(0, 5));
      if (llmReply) {
        return {
          ...fallback,
          reply: llmReply,
          toolsUsed: [...new Set([...fallback.toolsUsed, 'Gemini Reasoning'])],
          source: 'gemini',
        };
      }
    }

    return fallback;
  }

  #searchEntries(entries: HeritageEntry[], lower: string): HeritageEntry[] {
    const tokens = lower
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length > 2 && !['the', 'and', 'for', 'about', 'tell', 'what', 'show', 'open', 'are', 'with', 'from', 'sri', 'lanka', 'lankan', 'heritage'].includes(t));

    if (tokens.length === 0) return [];

    return entries
      .map((entry) => {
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

        let score = 0;
        for (const token of tokens) {
          if (entry.title.toLowerCase().includes(token)) score += 5;
          else if (haystack.includes(token)) score += 2;
        }
        return { entry, score };
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((item) => item.entry);
  }

  async #buildGroundedReply(
    _query: string,
    lower: string,
    entries: HeritageEntry[],
    matched: HeritageEntry[],
    toolsUsed: string[],
    actions: AgentAction[],
  ): Promise<AgentChatReply> {
    const isEndangered = /\b(endangered|risk|vanish|disappear|urgent|threat|save)\b/.test(lower);
    const isQuiz = /\b(quiz|test|challenge|game|badge)\b/.test(lower);
    const isAtlas = /\b(map|atlas|where|location|province|tour|route|itinerary)\b/.test(lower);
    const isTimeline = /\b(timeline|history|ancient|century|chronolog|oldest|era)\b/.test(lower);
    const isContribute = /\b(contribute|submit|add|share|upload|curator)\b/.test(lower);
    const isSaveIntent = /\b(save|bookmark|favorite|favourite|collect)\b/.test(lower);

    // Check explicit province filter
    const detectedProvince = Object.entries(PROVINCE_KEYWORDS).find(([k]) => lower.includes(k))?.[1];
    const detectedCategory = Object.entries(CATEGORY_KEYWORDS).find(([k]) => lower.includes(k))?.[1];

    if (isQuiz) {
      toolsUsed.push('Navigation Planner');
      actions.push({ label: 'Start Heritage Quiz', type: 'navigate', target: '#/quiz' });
      return {
        reply:
          'Ready to test your Sri Lankan heritage knowledge? The quiz covers ancient hydraulic engineering (Bisokotuwa), Kandyan Ves rituals, Ambalangoda Kolam masks, Beeralu lace, and folk poetry—and awards a tiered Archivist badge.',
        toolsUsed,
        actions,
        suggestions: ['Which traditions are endangered?', 'Plan a Central Province tour', 'Tell me about Sigiriya'],
        source: 'archive-rag',
      };
    }

    if (isContribute) {
      toolsUsed.push('Stewardship Workflow');
      actions.push(
        { label: 'Submit a Tradition', type: 'navigate', target: '#/contribute' },
        { label: 'Open Curator Review', type: 'navigate', target: '#/contribute?tab=curator' },
      );
      return {
        reply:
          'You can help preserve Sri Lanka’s living heritage by documenting a local craft, song, festival, or historic place. Submitted entries enter the Curator Review queue—and once approved, they appear live in the archive and atlas.',
        toolsUsed,
        actions,
        suggestions: ['Which traditions are endangered?', 'Explore Traditional Crafts', 'Open Sri Lanka Atlas'],
        source: 'archive-rag',
      };
    }

    if (isTimeline) {
      const events = await this.#timelineRepository.findAll(detectedCategory);
      toolsUsed.push('Timeline Lookup');
      actions.push({ label: 'Open Full Timeline', type: 'navigate', target: '#/timeline' });
      const oldest = events[0];
      const highlight = events.slice(0, 3).map((e) => `${e.yearLabel}: ${e.title}`).join('; ');
      return {
        reply: `Our timeline spans over 2,400 years of Sri Lankan heritage${oldest ? `, starting from ${oldest.yearLabel} (${oldest.title})` : ''}. Key milestones include ${highlight}.`,
        toolsUsed,
        actions,
        suggestions: ['Tell me about Anuradhapura', 'Open Sri Lanka Atlas', 'Take the Heritage Quiz'],
        source: 'archive-rag',
      };
    }

    if (isEndangered) {
      const endangered = entries.filter((e) => e.preservationStatus === 'endangered');
      toolsUsed.push('Risk Filter');
      const names = endangered.map((e) => `${e.title} (${e.state})`).join(', ');
      actions.push({ label: 'View Endangered Archive', type: 'navigate', target: '#/explore?status=endangered' });
      if (endangered[0]) {
        actions.push({ label: `Read ${endangered[0].title}`, type: 'navigate', target: `#/story/${endangered[0].slug}` });
      }
      return {
        reply: `There are currently ${endangered.length} endangered Sri Lankan traditions in the archive: ${names}. They face pressures from mass-produced imitations and fewer young apprentices.`,
        toolsUsed,
        actions,
        suggestions: endangered.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['How can I contribute?']),
        source: 'archive-rag',
      };
    }

    if (detectedProvince && (isAtlas || matched.length > 1 || lower.includes('tour') || lower.includes('province'))) {
      const regional = entries.filter((e) => e.region === detectedProvince);
      toolsUsed.push('Regional Filter');
      actions.push(
        { label: `Explore ${detectedProvince} Province`, type: 'navigate', target: `#/explore?region=${encodeURIComponent(detectedProvince)}` },
        { label: 'Open Sri Lanka Atlas', type: 'navigate', target: '#/atlas' },
      );
      if (regional[0]) {
        actions.push({ label: `Read ${regional[0].title}`, type: 'navigate', target: `#/story/${regional[0].slug}` });
      }
      const list = regional.map((e) => `${e.title} (${e.era})`).join(', ');
      return {
        reply:
          regional.length > 0
            ? `In the ${detectedProvince} Province, our archive highlights ${regional.length} documented heritage treasures: ${list}. You can inspect them on the interactive map or open any story directly below.`
            : `I couldn’t find entries yet for ${detectedProvince} Province—you can be the first to contribute one!`,
        toolsUsed,
        actions,
        suggestions: regional.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['Take the Heritage Quiz']),
        source: 'archive-rag',
      };
    }

    // Specific story match
    if (matched.length > 0) {
      const top = matched[0];
      actions.push(
        { label: `Open ${top.title}`, type: 'navigate', target: `#/story/${top.slug}` },
        { label: isSaveIntent ? `Save ${top.title}` : `Bookmark Story`, type: 'bookmark', target: top.slug, slug: top.slug },
        { label: 'Listen Aloud', type: 'narrate', target: top.narrationScript, slug: top.slug },
      );
      const riskSummary = top.riskFactors[0] ? ` Main preservation challenge: ${top.riskFactors[0]}.` : '';
      return {
        reply: `${top.title} (${top.state}, ${top.era}) is currently marked ${top.preservationStatus.toUpperCase()} with a vitality score of ${top.preservationScore}/100. ${top.summary}${riskSummary}`,
        toolsUsed,
        actions,
        suggestions: ['Which traditions are endangered?', 'Open Sri Lanka Atlas', 'Take the Heritage Quiz'],
        source: 'archive-rag',
      };
    }

    if (detectedCategory) {
      const filtered = entries.filter((e) => e.category === detectedCategory);
      toolsUsed.push('Category Filter');
      actions.push({ label: `Filter ${detectedCategory} entries`, type: 'navigate', target: `#/explore?category=${detectedCategory}` });
      return {
        reply: `We have ${filtered.length} documented entries in this category: ${filtered.map((e) => e.title).join(', ')}. Open any card in the archive to read its full chapters or listen via oral narration.`,
        toolsUsed,
        actions,
        suggestions: filtered.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['Which traditions are endangered?']),
        source: 'archive-rag',
      };
    }

    if (isAtlas) {
      toolsUsed.push('Atlas Guide');
      actions.push({ label: 'Open Sri Lanka Atlas', type: 'navigate', target: '#/atlas' });
      return {
        reply:
          'The Sri Lanka Heritage Atlas maps living traditions from Jaffna’s Nallur Kovil in the North through Anuradhapura, Sigiriya, and Kandy down to Ambalangoda and Galle Fort in the South.',
        toolsUsed,
        actions,
        suggestions: ['Plan a Central Province tour', 'Show Southern crafts', 'Which traditions are endangered?'],
        source: 'archive-rag',
      };
    }

    // Friendly general guide reply
    toolsUsed.push('Archive Overview');
    actions.push(
      { label: 'Explore Archive', type: 'navigate', target: '#/explore' },
      { label: 'Sri Lanka Atlas', type: 'navigate', target: '#/atlas' },
      { label: 'Heritage Quiz', type: 'navigate', target: '#/quiz' },
    );
    return {
      reply: `Ayubowan! I am Kala, your URUMAYA Heritage AI Guide. I can answer questions about ${entries.length} Sri Lankan heritage stories, highlight endangered crafts, plan a provincial route, bookmark stories for you, or narrate summaries aloud.`,
      toolsUsed,
      actions,
      suggestions: [
        'Which traditions are endangered?',
        'Tell me about Kandyan Ves Dance',
        'Plan a Central Province tour',
        'Take the Heritage Quiz',
      ],
      source: 'archive-rag',
    };
  }

  async #tryGeminiReply(query: string, contextEntries: HeritageEntry[]): Promise<string | null> {
    if (!this.#geminiApiKey) return null;
    try {
      const contextText = contextEntries
        .slice(0, 4)
        .map((e) => `- ${e.title} (${e.state}, ${e.era}, ${e.preservationStatus}, ${e.preservationScore}/100): ${e.summary}`)
        .join('\n');

      const prompt = `You are Kala, a warm, concise Sri Lankan cultural heritage museum guide for the URUMAYA website. Answer in 2-4 clear sentences grounded ONLY in these archive facts:\n${contextText}\n\nUser question: ${query}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(this.#geminiApiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
          }),
        },
      );
      if (!res.ok) return null;
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      return json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch {
      return null;
    }
  }
}
