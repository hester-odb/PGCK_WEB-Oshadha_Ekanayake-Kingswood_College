(function (root) {
  'use strict';

  const PROVINCE_KEYWORDS = {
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

  const CATEGORY_KEYWORDS = {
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

  const STOP_WORDS = new Set([
    'the', 'and', 'for', 'about', 'tell', 'what', 'show', 'open', 'are', 'with',
    'from', 'sri', 'lanka', 'lankan', 'heritage', 'please', 'can', 'you', 'how',
  ]);

  /**
   * Encapsulates the URUMAYA Heritage AI Guide ("Kala") on the client.
   * Calls the live backend /api/v1/agent/chat endpoint when available (including Gemini mode),
   * and seamlessly executes grounded local retrieval + action planning offline via index.html.
   */
  class HeritageAgent {
    #api;

    constructor(archiveService) {
      this.#api = archiveService;
    }

    async ask(message) {
      const trimmed = String(message || '').trim();
      if (!trimmed) {
        return {
          reply: 'Ask me about any Sri Lankan heritage tradition, craft, festival, or province!',
          toolsUsed: ['Ready'],
          actions: [],
          suggestions: this.getDefaultSuggestions(),
          source: 'offline-rag',
        };
      }

      if (this.#api.mode === 'live') {
        try {
          return await this.#api.askAgent(trimmed, window.location.hash || '#/');
        } catch {
          // Fall back gracefully to local archive retrieval
        }
      }

      return this.#respondOffline(trimmed);
    }

    getDefaultSuggestions() {
      return [
        'Which traditions are endangered?',
        'Tell me about Kandyan Ves Dance',
        'Plan a Central Province tour',
        'Take the Heritage Quiz',
      ];
    }

    async #respondOffline(query) {
      const lower = query.toLowerCase();
      const entries = await this.#api.listHeritage({ sort: 'risk' });
      const matched = this.#searchEntries(entries, lower);
      const toolsUsed = [];
      const actions = [];

      if (matched.length > 0) toolsUsed.push('Archive Search');

      const isEndangered = /\b(endangered|risk|vanish|disappear|urgent|threat|save)\b/.test(lower);
      const isQuiz = /\b(quiz|test|challenge|game|badge)\b/.test(lower);
      const isAtlas = /\b(map|atlas|where|location|province|tour|route|itinerary)\b/.test(lower);
      const isTimeline = /\b(timeline|history|ancient|century|chronolog|oldest|era)\b/.test(lower);
      const isContribute = /\b(contribute|submit|add|share|upload|curator)\b/.test(lower);
      const isSaveIntent = /\b(save|bookmark|favorite|favourite|collect)\b/.test(lower);

      const detectedProvince = Object.entries(PROVINCE_KEYWORDS).find(([k]) => lower.includes(k))?.[1];
      const detectedCategory = Object.entries(CATEGORY_KEYWORDS).find(([k]) => lower.includes(k))?.[1];

      if (isQuiz) {
        toolsUsed.push('Navigation Planner');
        actions.push({ label: 'Start Heritage Quiz', type: 'navigate', target: '#/quiz' });
        return {
          reply:
            'Ready to test your Sri Lankan heritage knowledge? The quiz covers ancient hydraulic engineering (Bisokotuwa), Kandyan Ves rituals, Ambalangoda Kolam masks, Beeralu lace, and Pel Kavi poetry—and awards a tiered Archivist badge.',
          toolsUsed,
          actions,
          suggestions: ['Which traditions are endangered?', 'Plan a Central Province tour', 'Tell me about Sigiriya'],
          source: 'offline-rag',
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
            'You can help preserve Sri Lanka’s living heritage by documenting a local craft, song, festival, or historic place. Approved entries are promoted directly into the archive and Sri Lanka Atlas.',
          toolsUsed,
          actions,
          suggestions: ['Which traditions are endangered?', 'Show Traditional Crafts', 'Open Sri Lanka Atlas'],
          source: 'offline-rag',
        };
      }

      if (isTimeline) {
        const events = await this.#api.getTimeline(detectedCategory || '');
        toolsUsed.push('Timeline Lookup');
        actions.push({ label: 'Open Full Timeline', type: 'navigate', target: '#/timeline' });
        const preview = events.slice(0, 3).map((e) => `${e.yearLabel}: ${e.title}`).join('; ');
        return {
          reply: `Our timeline spans over 2,400 years of Sri Lankan heritage. Early highlights include ${preview}.`,
          toolsUsed,
          actions,
          suggestions: ['Tell me about Anuradhapura', 'Open Sri Lanka Atlas', 'Take the Heritage Quiz'],
          source: 'offline-rag',
        };
      }

      if (isEndangered) {
        const endangered = entries.filter((e) => e.preservationStatus === 'endangered');
        toolsUsed.push('Risk Filter');
        actions.push({ label: 'View Endangered Archive', type: 'navigate', target: '#/explore?status=endangered' });
        if (endangered[0]) {
          actions.push({ label: `Read ${endangered[0].title}`, type: 'navigate', target: `#/story/${endangered[0].slug}` });
        }
        return {
          reply: `There are ${endangered.length} endangered Sri Lankan traditions currently in the archive: ${endangered.map((e) => `${e.title} (${e.state})`).join(', ')}. They face pressures from factory imitations and fewer young apprentices.`,
          toolsUsed,
          actions,
          suggestions: endangered.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['How can I contribute?']),
          source: 'offline-rag',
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
        return {
          reply:
            regional.length > 0
              ? `In the ${detectedProvince} Province, explore ${regional.length} documented heritage treasures: ${regional.map((e) => `${e.title} (${e.era})`).join(', ')}.`
              : `No entries documented yet for ${detectedProvince} Province—you can contribute the first!`,
          toolsUsed,
          actions,
          suggestions: regional.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['Take the Heritage Quiz']),
          source: 'offline-rag',
        };
      }

      if (matched.length > 0) {
        const top = matched[0];
        actions.push(
          { label: `Open ${top.title}`, type: 'navigate', target: `#/story/${top.slug}` },
          { label: isSaveIntent ? `Save ${top.title}` : 'Bookmark Story', type: 'bookmark', target: top.slug, slug: top.slug },
          { label: 'Listen Aloud', type: 'narrate', target: top.narrationScript, slug: top.slug },
        );
        const riskNote = top.riskFactors[0] ? ` Main challenge: ${top.riskFactors[0]}.` : '';
        return {
          reply: `${top.title} (${top.state}, ${top.era}) is marked ${top.preservationStatus.toUpperCase()} with a vitality index of ${top.preservationScore}/100. ${top.summary}${riskNote}`,
          toolsUsed,
          actions,
          suggestions: ['Which traditions are endangered?', 'Open Sri Lanka Atlas', 'Take the Heritage Quiz'],
          source: 'offline-rag',
        };
      }

      if (detectedCategory) {
        const filtered = entries.filter((e) => e.category === detectedCategory);
        toolsUsed.push('Category Filter');
        actions.push({ label: `Filter ${detectedCategory} stories`, type: 'navigate', target: `#/explore?category=${detectedCategory}` });
        return {
          reply: `We have ${filtered.length} documented stories in this category: ${filtered.map((e) => e.title).join(', ')}.`,
          toolsUsed,
          actions,
          suggestions: filtered.slice(0, 2).map((e) => `Tell me about ${e.title}`).concat(['Which traditions are endangered?']),
          source: 'offline-rag',
        };
      }

      if (isAtlas) {
        toolsUsed.push('Atlas Guide');
        actions.push({ label: 'Open Sri Lanka Atlas', type: 'navigate', target: '#/atlas' });
        return {
          reply:
            'The Sri Lanka Heritage Atlas maps living traditions from Jaffna’s Nallur Kovil down through Anuradhapura, Sigiriya, and Kandy to Ambalangoda and Galle Fort.',
          toolsUsed,
          actions,
          suggestions: ['Plan a Central Province tour', 'Show Southern crafts', 'Which traditions are endangered?'],
          source: 'offline-rag',
        };
      }

      toolsUsed.push('Archive Overview');
      actions.push(
        { label: 'Explore Archive', type: 'navigate', target: '#/explore' },
        { label: 'Sri Lanka Atlas', type: 'navigate', target: '#/atlas' },
        { label: 'Heritage Quiz', type: 'navigate', target: '#/quiz' },
      );
      return {
        reply: `Ayubowan! I am Kala, your URUMAYA Heritage AI Guide. I can answer questions about ${entries.length} Sri Lankan heritage stories, highlight endangered crafts, plan provincial routes, bookmark stories, or narrate summaries aloud.`,
        toolsUsed,
        actions,
        suggestions: this.getDefaultSuggestions(),
        source: 'offline-rag',
      };
    }

    #searchEntries(entries, lower) {
      const tokens = lower
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 2 && !STOP_WORDS.has(t));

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
          tokens.forEach((token) => {
            if (entry.title.toLowerCase().includes(token)) score += 5;
            else if (haystack.includes(token)) score += 2;
          });
          return { entry, score };
        })
        .filter((item) => item.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((item) => item.entry);
    }
  }

  root.Urumaya = root.Urumaya || {};
  root.Urumaya.HeritageAgent = HeritageAgent;
})(window);
