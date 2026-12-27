(function (root) {
  'use strict';

  const RISK_RANK = { endangered: 0, vulnerable: 1, thriving: 2 };
  const STORAGE_KEYS = {
    clientId: 'urumaya_client_id',
    bookmarks: 'urumaya_bookmarks_v1',
    submissions: 'urumaya_submissions_v1',
    promoted: 'urumaya_promoted_v1',
  };

  /**
   * Encapsulates dual-mode persistence: connects automatically to the live Node/Express API
   * when available on http://localhost:4000/api/v1, and falls back seamlessly to localStorage
   * + embedded Sri Lankan heritage data when opened offline via index.html (file://).
   */
  class ArchiveService {
    #apiBase = 'http://localhost:4000/api/v1';
    #mode = 'local'; // 'live' | 'local'
    #clientId = '';
    #seed = null;
    #modeListeners = new Set();

    constructor(seedData) {
      this.#seed = seedData;
      this.#clientId = this.#resolveClientId();
      this.#seedLocalStorage();
    }

    get mode() {
      return this.#mode;
    }

    onModeChange(listener) {
      this.#modeListeners.add(listener);
      listener(this.#mode);
      return () => this.#modeListeners.delete(listener);
    }

    async detectBackend() {
      try {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 900);
        const res = await fetch(`${this.#apiBase}/health`, { signal: controller.signal });
        window.clearTimeout(timer);
        if (res.ok) {
          this.#setMode('live');
          return true;
        }
      } catch {
        // Offline / file:// standalone mode
      }
      this.#setMode('local');
      return false;
    }

    #setMode(next) {
      if (this.#mode === next) return;
      this.#mode = next;
      this.#modeListeners.forEach((fn) => fn(next));
    }

    #resolveClientId() {
      try {
        let id = localStorage.getItem(STORAGE_KEYS.clientId);
        if (!id) {
          id = `sl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          localStorage.setItem(STORAGE_KEYS.clientId, id);
        }
        return id;
      } catch {
        return 'sl-guest-local';
      }
    }

    #seedLocalStorage() {
      try {
        if (!localStorage.getItem(STORAGE_KEYS.submissions)) {
          localStorage.setItem(STORAGE_KEYS.submissions, JSON.stringify(this.#seed.submissions));
        }
        if (!localStorage.getItem(STORAGE_KEYS.bookmarks)) {
          localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEYS.promoted)) {
          localStorage.setItem(STORAGE_KEYS.promoted, JSON.stringify([]));
        }
      } catch {
        // Ignore restricted storage contexts
      }
    }

    #readJson(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    #writeJson(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore storage quota errors
      }
    }

    async #fetchApi(path, options = {}) {
      const headers = {
        'X-Client-Id': this.#clientId,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      };
      const res = await fetch(`${this.#apiBase}${path}`, { ...options, headers });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error?.message || `API error ${res.status}`);
      }
      return json.data;
    }

    #getAllLocalEntries() {
      const promoted = this.#readJson(STORAGE_KEYS.promoted, []);
      return [...promoted, ...this.#seed.heritage];
    }

    async getStats() {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/stats');
        } catch {
          this.#setMode('local');
        }
      }
      const entries = this.#getAllLocalEntries();
      const submissions = this.#readJson(STORAGE_KEYS.submissions, []);
      const districts = new Set(entries.map((e) => e.state));
      const byCategory = { craft: 0, folklore: 0, festival: 0, place: 0, tradition: 0 };
      let endangeredCount = 0;
      let totalChapters = 0;
      entries.forEach((e) => {
        byCategory[e.category] = (byCategory[e.category] || 0) + 1;
        if (e.preservationStatus === 'endangered') endangeredCount += 1;
        totalChapters += e.chapters.length;
      });
      return {
        totalEntries: entries.length,
        statesRepresented: districts.size,
        endangeredCount,
        totalChapters,
        totalSubmissions: submissions.length,
        pendingSubmissions: submissions.filter((s) => s.status === 'pending').length,
        byCategory,
      };
    }

    async listHeritage(filter = {}) {
      if (this.#mode === 'live') {
        try {
          const qs = new URLSearchParams();
          Object.entries(filter).forEach(([k, v]) => {
            if (v) qs.set(k, v);
          });
          return await this.#fetchApi(`/heritage${qs.toString() ? `?${qs}` : ''}`);
        } catch {
          this.#setMode('local');
        }
      }

      const search = (filter.search || '').trim().toLowerCase();
      const items = this.#getAllLocalEntries().filter((entry) => {
        if (filter.category && entry.category !== filter.category) return false;
        if (filter.region && entry.region.toLowerCase() !== filter.region.toLowerCase()) return false;
        if (filter.status && entry.preservationStatus !== filter.status) return false;
        if (search) {
          const hay = [entry.title, entry.subtitle, entry.summary, entry.state, entry.region, ...entry.tags]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      const sort = filter.sort || 'risk';
      if (sort === 'title') items.sort((a, b) => a.title.localeCompare(b.title));
      else if (sort === 'oldest') items.sort((a, b) => a.periodYear - b.periodYear);
      else if (sort === 'newest') items.sort((a, b) => b.periodYear - a.periodYear);
      else items.sort((a, b) => (RISK_RANK[a.preservationStatus] - RISK_RANK[b.preservationStatus]) || (a.preservationScore - b.preservationScore));

      return items;
    }

    async getFeatured(limit = 3) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi(`/heritage/featured?limit=${limit}`);
        } catch {
          this.#setMode('local');
        }
      }
      return this.#getAllLocalEntries().filter((e) => e.featured).slice(0, limit);
    }

    async getStory(slug) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi(`/heritage/${encodeURIComponent(slug)}`);
        } catch {
          this.#setMode('local');
        }
      }
      const all = this.#getAllLocalEntries();
      const entry = all.find((e) => e.slug === slug);
      if (!entry) throw new Error(`Heritage story "${slug}" not found.`);
      const related = all
        .filter((e) => e.slug !== slug)
        .sort((a, b) => {
          const sa = (a.category === entry.category ? 3 : 0) + (a.region === entry.region ? 2 : 0);
          const sb = (b.category === entry.category ? 3 : 0) + (b.region === entry.region ? 2 : 0);
          return sb - sa;
        })
        .slice(0, 3);
      return { entry, related };
    }

    async getRegions() {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/heritage/regions');
        } catch {
          this.#setMode('local');
        }
      }
      const grouped = new Map();
      this.#getAllLocalEntries().forEach((e) => {
        if (!grouped.has(e.region)) grouped.set(e.region, []);
        grouped.get(e.region).push(e);
      });
      return Array.from(grouped.entries())
        .map(([region, entries]) => ({
          region,
          states: Array.from(new Set(entries.map((e) => e.state))),
          count: entries.length,
          entries,
        }))
        .sort((a, b) => b.count - a.count);
    }

    async getTimeline(category = '') {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi(`/timeline${category ? `?category=${category}` : ''}`);
        } catch {
          this.#setMode('local');
        }
      }
      return this.#seed.timeline
        .filter((e) => !category || e.category === category)
        .sort((a, b) => a.year - b.year);
    }

    async getQuiz(limit = 6) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi(`/quiz?limit=${limit}`);
        } catch {
          this.#setMode('local');
        }
      }
      return [...this.#seed.quiz]
        .sort(() => Math.random() - 0.5)
        .slice(0, Math.min(limit, this.#seed.quiz.length))
        .map(({ correctIndex, explanation, ...pub }) => pub);
    }

    async scoreQuiz(answers) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/quiz/score', {
            method: 'POST',
            body: JSON.stringify({ answers }),
          });
        } catch {
          this.#setMode('local');
        }
      }
      const map = new Map(this.#seed.quiz.map((q) => [q.id, q]));
      let score = 0;
      const breakdown = answers.map((a) => {
        const q = map.get(a.questionId);
        const correct = q && q.correctIndex === a.selectedIndex;
        if (correct) score += 1;
        return {
          questionId: a.questionId,
          correct: Boolean(correct),
          explanation: q ? q.explanation : '',
          relatedSlug: q ? q.relatedSlug : undefined,
        };
      });
      const total = answers.length;
      const percentage = Math.round((score / total) * 100);
      const badge =
        percentage >= 90
          ? { tier: 'keeper', title: 'Guardian of Sri Lankan Heritage', description: 'Extraordinary stewardship across island crafts, folklore, and historic sanctuaries.' }
          : percentage >= 70
            ? { tier: 'archivist', title: 'Senior Cultural Archivist', description: 'Deep command of Sri Lanka’s ancient hydraulics, rituals, and living arts.' }
            : percentage >= 40
              ? { tier: 'explorer', title: 'Heritage Wayfarer', description: 'A strong start—explore a few more stories across the provinces to level up.' }
              : { tier: 'apprentice', title: 'Curious Apprentice', description: 'Every preservation journey begins with curiosity. Explore the archive and try again!' };
      return { score, total, percentage, badge, breakdown };
    }

    async getBookmarks() {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/bookmarks');
        } catch {
          this.#setMode('local');
        }
      }
      const slugs = this.#readJson(STORAGE_KEYS.bookmarks, []);
      const all = this.#getAllLocalEntries();
      return {
        slugs,
        entries: slugs.map((s) => all.find((e) => e.slug === s)).filter(Boolean),
      };
    }

    async toggleBookmark(slug) {
      const current = await this.getBookmarks();
      const exists = current.slugs.includes(slug);
      if (this.#mode === 'live') {
        try {
          await this.#fetchApi(`/bookmarks/${encodeURIComponent(slug)}`, {
            method: exists ? 'DELETE' : 'POST',
          });
          return !exists;
        } catch {
          this.#setMode('local');
        }
      }
      const next = exists ? current.slugs.filter((s) => s !== slug) : [slug, ...current.slugs];
      this.#writeJson(STORAGE_KEYS.bookmarks, next);
      return !exists;
    }

    async listSubmissions() {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/submissions');
        } catch {
          this.#setMode('local');
        }
      }
      return this.#readJson(STORAGE_KEYS.submissions, []);
    }

    async createSubmission(payload) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi('/submissions', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
        } catch {
          this.#setMode('local');
        }
      }
      const item = {
        ...payload,
        id: `sub-${Date.now().toString(36)}`,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      const items = this.#readJson(STORAGE_KEYS.submissions, []);
      this.#writeJson(STORAGE_KEYS.submissions, [item, ...items]);
      return item;
    }

    async reviewSubmission(id, status) {
      if (this.#mode === 'live') {
        try {
          return await this.#fetchApi(`/submissions/${encodeURIComponent(id)}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status }),
          });
        } catch {
          this.#setMode('local');
        }
      }
      const items = this.#readJson(STORAGE_KEYS.submissions, []);
      let updated = null;
      const nextItems = items.map((item) => {
        if (item.id !== id) return item;
        const promotedSlug = status === 'approved'
          ? (item.promotedSlug || item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
          : undefined;
        updated = { ...item, status, ...(promotedSlug ? { promotedSlug } : {}) };
        if (status === 'approved' && !item.promotedSlug) {
          this.#promoteLocal(updated, promotedSlug);
        }
        return updated;
      });
      this.#writeJson(STORAGE_KEYS.submissions, nextItems);
      return { submission: updated };
    }

    async askAgent(message, currentPath = '#/') {
      if (this.#mode === 'live') {
        return this.#fetchApi('/agent/chat', {
          method: 'POST',
          body: JSON.stringify({ message, currentPath }),
        });
      }
      throw new Error('AGENT_OFFLINE');
    }

    #promoteLocal(sub, slug) {
      const defaults = {
        craft: 'images/sl-kolam-masks.jpg',
        folklore: 'images/sl-jana-kavi.jpg',
        festival: 'images/sl-esala-perahera.jpg',
        place: 'images/sl-sigiriya.jpg',
        tradition: 'images/sl-ves-dance.jpg',
      };
      const coords = {
        North: { x: 185, y: 112 },
        'North Central': { x: 235, y: 215 },
        'North Western': { x: 170, y: 265 },
        Central: { x: 250, y: 345 },
        West: { x: 155, y: 382 },
        East: { x: 332, y: 270 },
        Uva: { x: 300, y: 400 },
        Sabaragamuwa: { x: 215, y: 425 },
        South: { x: 212, y: 482 },
      };
      const entry = {
        id: `comm-${sub.id}`,
        slug,
        title: sub.title,
        subtitle: sub.subtitle,
        category: sub.category,
        region: sub.region,
        state: sub.state,
        era: sub.era,
        periodYear: 1850,
        preservationStatus: sub.preservationStatus,
        preservationScore: sub.preservationStatus === 'endangered' ? 30 : sub.preservationStatus === 'vulnerable' ? 58 : 82,
        imageUrl: defaults[sub.category] || 'images/sl-hero-kandy-temple.jpg',
        accentColor: '#A93B24',
        summary: sub.story.slice(0, 210),
        narrationScript: `${sub.title}. ${sub.subtitle}. ${sub.story}`,
        tags: ['community-archive', sub.category, sub.state.toLowerCase()],
        featured: false,
        readingTimeMinutes: 3,
        coordinates: coords[sub.region] || { x: 245, y: 345 },
        keyFacts: [
          { label: 'District', value: sub.state },
          { label: 'Province', value: sub.region },
          { label: 'Documented By', value: sub.contributorName },
          { label: 'Era', value: sub.era },
        ],
        chapters: sub.story
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((content, i) => ({
            id: `${slug}-ch-${i + 1}`,
            title: i === 0 ? 'Living Memory' : `Chapter ${i + 1}`,
            subtitle: `Contributed by ${sub.contributorName}`,
            content,
          })),
        riskFactors: [sub.riskNotes],
        preservationEfforts: [`Preserved through the URUMAYA Community Archive by ${sub.contributorName}.`],
        communitySubmitted: true,
        createdAt: new Date().toISOString(),
      };
      const existing = this.#readJson(STORAGE_KEYS.promoted, []);
      this.#writeJson(STORAGE_KEYS.promoted, [entry, ...existing]);
    }
  }

  root.Urumaya = root.Urumaya || {};
  root.Urumaya.ArchiveService = ArchiveService;
})(window);
