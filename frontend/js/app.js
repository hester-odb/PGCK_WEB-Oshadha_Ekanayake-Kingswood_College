(function (root) {
  'use strict';

  const CATEGORY_LABELS = {
    craft: 'Traditional Crafts',
    folklore: 'Folklore & Oral Art',
    festival: 'Festivals',
    place: 'Historic Places',
    tradition: 'Living Traditions',
  };

  const CATEGORY_ICONS = {
    craft: '🎨',
    folklore: '📜',
    festival: '🪔',
    place: '🏛️',
    tradition: '🥁',
  };

  const STATUS_LABELS = {
    thriving: 'Thriving',
    vulnerable: 'Vulnerable',
    endangered: 'Endangered',
  };

  const STATUS_COLORS = {
    endangered: '#A62B2B',
    vulnerable: '#A96912',
    thriving: '#2E6F4E',
  };

  // Accurate stylized silhouette of Sri Lanka (viewBox 0 0 440 560)
  const SRI_LANKA_OUTLINE =
    'M162,46 L186,42 L202,62 L198,88 L222,108 L256,142 L288,184 L318,228 L342,276 L354,326 L350,378 L328,424 L292,466 L246,496 L204,510 L172,494 L144,458 L128,412 L120,362 L122,312 L130,262 L124,218 L138,176 L154,142 L152,108 L142,84 L148,60 Z';

  /**
   * Encapsulated single-page application controller for URUMAYA (Sri Lanka).
   * Uses hash routing so it runs seamlessly both over file:// (index.html) and HTTP.
   */
  class UrumayaApp {
    #rootEl;
    #api;
    #toast;
    #narrator;
    #savedSlugs = new Set();
    #mobileMenuOpen = false;
    #exploreState = { category: '', region: '', status: '', search: '', sort: 'risk', layout: 'grid' };
    #atlasRegion = '';
    #timelineCategory = '';
    #quizState = { questions: [], index: 0, answers: {}, result: null };
    #contributeTab = 'submit';
    #searchTimer = null;

    constructor(rootEl, api, toast, narrator) {
      this.#rootEl = rootEl;
      this.#api = api;
      this.#toast = toast;
      this.#narrator = narrator;
    }

    async start() {
      this.#api.onModeChange(() => this.#updateModeBadge());
      window.addEventListener('hashchange', async () => {
        this.#narrator.stop();
        this.#mobileMenuOpen = false;
        await this.#syncBookmarks();
        await this.#renderRoute();
      });

      await this.#api.detectBackend();
      await this.#syncBookmarks();
      await this.#renderRoute();
    }

    async #syncBookmarks() {
      const data = await this.#api.getBookmarks();
      this.#savedSlugs = new Set(data.slugs);
    }

    #parseHash() {
      const raw = (window.location.hash || '#/').replace(/^#/, '');
      const [pathPart, queryPart] = raw.split('?');
      const params = new URLSearchParams(queryPart || '');
      return { path: pathPart || '/', params };
    }

    #esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    #badge(text, tone = 'neutral', withDot = false) {
      return `<span class="badge badge--${tone}">${withDot ? '<span class="badge-dot"></span>' : ''}${this.#esc(text)}</span>`;
    }

    #renderShell(activePath, contentHtml) {
      const mode = this.#api.mode;
      const modeLabel = mode === 'live' ? 'Live API' : 'Offline Ready';
      const navItems = [
        { to: '#/explore', label: 'Explore', key: '/explore' },
        { to: '#/atlas', label: 'Sri Lanka Atlas', key: '/atlas' },
        { to: '#/timeline', label: 'Timeline', key: '/timeline' },
        { to: '#/quiz', label: 'Heritage Quiz', key: '/quiz' },
        { to: '#/contribute', label: 'Contribute', key: '/contribute' },
      ];

      this.#rootEl.innerHTML = `
        <header class="navbar">
          <div class="container navbar__inner">
            <a href="#/" class="brand">
              <span class="brand__mark" aria-hidden="true">U</span>
              <span class="brand__text">
                <span class="brand__name">URUMAYA</span>
                <span class="brand__tag">Sri Lanka Heritage</span>
              </span>
            </a>

            <nav class="nav-links" aria-label="Primary navigation">
              ${navItems
                .map(
                  (item) =>
                    `<a href="${item.to}" class="nav-link ${activePath === item.key ? 'active' : ''}">${item.label}</a>`,
                )
                .join('')}
            </nav>

            <div class="nav-actions">
              <span id="mode-pill" class="source-pill ${mode === 'live' ? 'is-live' : ''}" title="Automatically connects to backend API when running">
                <span class="source-dot"></span>${modeLabel}
              </span>
              <a href="#/collection" class="nav-bookmark" aria-label="Saved collection">
                <span>🔖</span>
                <span class="nav-bookmark__label">Collection</span>
                ${this.#savedSlugs.size > 0 ? `<span class="nav-bookmark__count">${this.#savedSlugs.size}</span>` : ''}
              </a>
              <button type="button" class="nav-menu-btn" id="mobile-menu-toggle" aria-label="Toggle menu">☰</button>
            </div>
          </div>
          <nav class="mobile-menu ${this.#mobileMenuOpen ? 'open' : ''}" id="mobile-menu">
            ${navItems.map((i) => `<a href="${i.to}" class="nav-link">${i.label}</a>`).join('')}
            <a href="#/collection" class="nav-link">Saved Collection (${this.#savedSlugs.size})</a>
          </nav>
        </header>

        <main class="app-main">${contentHtml}</main>

        <footer class="footer">
          <div class="container">
            <div class="footer__grid">
              <div>
                <div class="footer__title">URUMAYA</div>
                <p style="color:var(--color-ink-inverse-muted);font-size:0.9rem;margin-top:12px;max-width:340px;">
                  The Living Heritage of Sri Lanka — preserving traditional crafts, folklore, sacred spaces, festivals, and ancient hydraulic engineering for future generations.
                </p>
              </div>
              <div>
                <div class="footer__heading">Explore</div>
                <ul class="footer__links">
                  <li><a href="#/explore">Archive Explorer</a></li>
                  <li><a href="#/atlas">Sri Lanka Atlas</a></li>
                  <li><a href="#/timeline">Cultural Timeline</a></li>
                  <li><a href="#/collection">Saved Collection</a></li>
                </ul>
              </div>
              <div>
                <div class="footer__heading">Disciplines</div>
                <ul class="footer__links">
                  <li><a href="#/explore?category=craft">Traditional Crafts</a></li>
                  <li><a href="#/explore?category=folklore">Folklore & Oral Art</a></li>
                  <li><a href="#/explore?category=festival">Festivals</a></li>
                  <li><a href="#/explore?category=place">Historic Places</a></li>
                </ul>
              </div>
              <div>
                <div class="footer__heading">Participate</div>
                <ul class="footer__links">
                  <li><a href="#/contribute">Contribute Heritage</a></li>
                  <li><a href="#/contribute?tab=curator">Curator Moderation</a></li>
                  <li><a href="#/quiz">Test Your Roots Quiz</a></li>
                </ul>
              </div>
            </div>
            <div class="footer__bottom">
              <span>© 2026 URUMAYA — Digital Preservation of Sri Lankan Cultural Heritage.</span>
              <span>Runs offline via index.html or connected to the encapsulated Node.js API.</span>
            </div>
          </div>
        </footer>
      `;

      const menuBtn = document.getElementById('mobile-menu-toggle');
      const mobileMenu = document.getElementById('mobile-menu');
      menuBtn?.addEventListener('click', () => {
        this.#mobileMenuOpen = !this.#mobileMenuOpen;
        mobileMenu?.classList.toggle('open', this.#mobileMenuOpen);
      });

      this.#bindBookmarkButtons();
    }

    #updateModeBadge() {
      const pill = document.getElementById('mode-pill');
      if (!pill) return;
      const live = this.#api.mode === 'live';
      pill.classList.toggle('is-live', live);
      pill.innerHTML = `<span class="source-dot"></span>${live ? 'Live API' : 'Offline Ready'}`;
    }

    #renderCard(entry, layout = 'grid') {
      const saved = this.#savedSlugs.has(entry.slug);
      return `
        <article class="heritage-card ${layout === 'list' ? 'heritage-card--list' : ''}">
          <div class="heritage-card__media">
            <a href="#/story/${this.#esc(entry.slug)}">
              <img src="${this.#esc(entry.imageUrl)}" alt="${this.#esc(entry.title)}" loading="lazy" />
            </a>
            <button type="button" class="heritage-card__save ${saved ? 'is-saved' : ''}" data-bookmark-slug="${this.#esc(entry.slug)}" data-bookmark-title="${this.#esc(entry.title)}" title="${saved ? 'Remove from collection' : 'Save story'}">
              ${saved ? '★' : '☆'}
            </button>
          </div>
          <div class="heritage-card__body">
            <div class="heritage-card__badges">
              ${this.#badge(CATEGORY_LABELS[entry.category], 'indigo')}
              ${this.#badge(STATUS_LABELS[entry.preservationStatus], entry.preservationStatus, true)}
            </div>
            <a href="#/story/${this.#esc(entry.slug)}">
              <h3 class="heritage-card__title">${this.#esc(entry.title)}</h3>
            </a>
            <p class="heritage-card__summary">${this.#esc(entry.summary)}</p>
            <div class="heritage-card__footer">
              <span>${this.#esc(entry.state)} · ${entry.readingTimeMinutes} min</span>
              <a href="#/story/${this.#esc(entry.slug)}" class="heritage-card__cta">Read story →</a>
            </div>
          </div>
        </article>
      `;
    }

    #bindBookmarkButtons() {
      this.#rootEl.querySelectorAll('[data-bookmark-slug]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.preventDefault();
          const slug = btn.getAttribute('data-bookmark-slug');
          const title = btn.getAttribute('data-bookmark-title');
          if (!slug) return;
          const added = await this.#api.toggleBookmark(slug);
          await this.#syncBookmarks();
          this.#toast.show(
            added ? `Saved "${title}" to your collection` : `Removed "${title}" from collection`,
            added ? 'success' : 'info',
          );
          await this.#renderRoute();
        });
      });
    }

    async #renderRoute() {
      const { path, params } = this.#parseHash();
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (path === '/' || path === '') {
        await this.#renderHome();
      } else if (path === '/explore') {
        if (params.has('category')) this.#exploreState.category = params.get('category') || '';
        if (params.has('region')) this.#exploreState.region = params.get('region') || '';
        await this.#renderExplore();
      } else if (path.startsWith('/story/')) {
        const slug = decodeURIComponent(path.replace('/story/', ''));
        await this.#renderStory(slug);
      } else if (path === '/atlas') {
        await this.#renderAtlas();
      } else if (path === '/timeline') {
        await this.#renderTimeline();
      } else if (path === '/quiz') {
        await this.#renderQuiz();
      } else if (path === '/contribute') {
        if (params.get('tab') === 'curator') this.#contributeTab = 'curator';
        await this.#renderContribute();
      } else if (path === '/collection') {
        await this.#renderCollection();
      } else {
        await this.#renderHome();
      }
    }

    async #renderHome() {
      const [stats, featured] = await Promise.all([
        this.#api.getStats(),
        this.#api.getFeatured(3),
      ]);

      const categories = Object.keys(CATEGORY_LABELS);
      const html = `
        <section class="hero">
          <img src="images/sl-hero-kandy-temple.jpg" alt="Temple of the Sacred Tooth Relic (Sri Dalada Maligawa) in Kandy, Sri Lanka" class="hero__bg" />
          <div class="hero__overlay"></div>
          <div class="container">
            <div class="hero__content animate-fade-up">
              <span class="hero__eyebrow">✦ Digital Preservation of Sri Lankan Heritage</span>
              <h1 class="hero__title">Where Sri Lanka’s <em>living memory</em> endures.</h1>
              <p class="hero__desc">
                Journey across Sigiriya’s sky gardens, Kandyan Ves rhythms, Ambalangoda Kolam masks,
                Beeralu bobbin lace, and ancient Anuradhapura reservoirs through digital storytelling
                and built-in oral narration.
              </p>
              <div class="hero__actions">
                <a href="#/explore" class="btn btn--primary btn--lg">Explore the Archive →</a>
                <a href="#/atlas" class="btn btn--inverse btn--lg">Open Sri Lanka Atlas</a>
              </div>
            </div>
          </div>
        </section>

        <section class="stats-strip">
          <div class="container">
            <div class="stats-card">
              <div class="stat-item"><div class="stat-item__value">${stats.totalEntries}</div><div class="stat-item__label">Archived Stories</div></div>
              <div class="stat-item"><div class="stat-item__value">${stats.statesRepresented}</div><div class="stat-item__label">Districts Covered</div></div>
              <div class="stat-item"><div class="stat-item__value">${stats.endangeredCount}</div><div class="stat-item__label">Endangered Traditions</div></div>
              <div class="stat-item"><div class="stat-item__value">${stats.totalChapters}</div><div class="stat-item__label">Story Chapters</div></div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="eyebrow">Curated Spotlight</span>
                <h2 class="section-title">Featured Sri Lankan Stories</h2>
                <p class="section-subtitle">Multi-chapter chronicles honoring craftsmanship, hydraulic brilliance, and living rituals.</p>
              </div>
              <a href="#/explore" class="btn btn--secondary">View all stories →</a>
            </div>
            <div class="heritage-grid">${featured.map((e) => this.#renderCard(e)).join('')}</div>
          </div>
        </section>

        <section class="section" style="padding-top:18px;">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="eyebrow">Living Taxonomy</span>
                <h2 class="section-title">Browse by Heritage Discipline</h2>
              </div>
            </div>
            <div class="category-grid">
              ${categories
                .map(
                  (key) => `
                <a href="#/explore?category=${key}" class="category-tile">
                  <span class="category-tile__icon">${CATEGORY_ICONS[key]}</span>
                  <div>
                    <h3 class="category-tile__title">${CATEGORY_LABELS[key]}</h3>
                    <div class="category-tile__count">${stats.byCategory[key] || 0} documented</div>
                  </div>
                </a>
              `,
                )
                .join('')}
            </div>
          </div>
        </section>

        <section class="section" style="padding-top:10px;">
          <div class="container">
            <div class="mission-band">
              <div>
                <span class="eyebrow" style="color:#f2c48d;">Island-Wide Stewardship</span>
                <h2 class="mission-band__title">Every coastal lace band and mountain verse deserves a voice.</h2>
                <p class="mission-band__desc">
                  URUMAYA runs smoothly straight from your browser or connected to our live Node.js API—inviting students, artisans, and historians to listen, learn, and contribute Sri Lankan traditions.
                </p>
                <div class="hero__actions" style="margin-top:24px;">
                  <a href="#/contribute" class="btn btn--primary btn--lg">Contribute a Tradition</a>
                  <a href="#/quiz" class="btn btn--inverse btn--lg">Test Your Roots Quiz</a>
                </div>
              </div>
              <div class="mission-pillars">
                <div class="pillar-card"><span style="font-size:1.3rem;">🎧</span><div><h3>Built-in Oral Narration</h3><p>Listen aloud to any story using our encapsulated Web Speech NarratorEngine.</p></div></div>
                <div class="pillar-card"><span style="font-size:1.3rem;">🗺️</span><div><h3>Interactive Sri Lanka Atlas</h3><p>Explore provincial hotspots from Jaffna’s Nallur Kovil down to Galle Fort.</p></div></div>
                <div class="pillar-card"><span style="font-size:1.3rem;">⚡</span><div><h3>Works Offline or Live API</h3><p>Open index.html directly with zero setup, or start backend/ for live REST persistence.</p></div></div>
              </div>
            </div>
          </div>
        </section>
      `;

      this.#renderShell('/', html);
    }

    async #renderExplore() {
      const entries = await this.#api.listHeritage(this.#exploreState);
      const s = this.#exploreState;
      const provinces = ['Central', 'South', 'North', 'North Central', 'Uva', 'West', 'East', 'Sabaragamuwa', 'North Western'];

      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Digital Repository</span>
            <h1 class="page-hero__title">Sri Lanka Heritage Archive</h1>
            <p class="page-hero__desc">Filter documented crafts, monuments, rituals, folklore, and festivals by province, era, and preservation status.</p>
          </div>
        </section>

        <div class="container" style="padding-bottom:64px;">
          <div class="filter-panel">
            <div class="filter-row">
              <input type="search" id="exp-search" class="search-input" placeholder="Search Sigiriya, Kolam, Beeralu, Jaffna, Kandy..." value="${this.#esc(s.search)}" />
              <select id="exp-region" class="filter-select" aria-label="Filter by province">
                <option value="">All Provinces</option>
                ${provinces.map((p) => `<option value="${p}" ${s.region === p ? 'selected' : ''}>${p} Province</option>`).join('')}
              </select>
              <select id="exp-status" class="filter-select" aria-label="Filter by status">
                <option value="">All Statuses</option>
                <option value="endangered" ${s.status === 'endangered' ? 'selected' : ''}>Endangered</option>
                <option value="vulnerable" ${s.status === 'vulnerable' ? 'selected' : ''}>Vulnerable</option>
                <option value="thriving" ${s.status === 'thriving' ? 'selected' : ''}>Thriving</option>
              </select>
              <select id="exp-sort" class="filter-select" aria-label="Sort entries">
                <option value="risk" ${s.sort === 'risk' ? 'selected' : ''}>Urgency First</option>
                <option value="oldest" ${s.sort === 'oldest' ? 'selected' : ''}>Oldest First</option>
                <option value="newest" ${s.sort === 'newest' ? 'selected' : ''}>Most Recent</option>
                <option value="title" ${s.sort === 'title' ? 'selected' : ''}>Alphabetical</option>
              </select>
            </div>
            <div class="filter-row">
              <div class="category-pills">
                <button type="button" class="pill-btn ${s.category === '' ? 'active' : ''}" data-cat="">All Heritage</button>
                ${Object.keys(CATEGORY_LABELS)
                  .map(
                    (k) =>
                      `<button type="button" class="pill-btn ${s.category === k ? 'active' : ''}" data-cat="${k}">${CATEGORY_LABELS[k]}</button>`,
                  )
                  .join('')}
              </div>
              <button type="button" class="btn btn--secondary btn--sm" id="exp-layout-btn">
                ${s.layout === 'grid' ? '☰ List View' : '⊞ Grid View'}
              </button>
            </div>
          </div>

          <div class="results-bar">
            <span>Showing ${entries.length} documented heritage ${entries.length === 1 ? 'story' : 'stories'}</span>
            ${s.category || s.region || s.status || s.search ? `<button type="button" class="btn btn--ghost btn--sm" id="exp-clear">Clear filters</button>` : ''}
          </div>

          ${
            entries.length === 0
              ? `<div class="empty-state"><h3>No matching traditions found</h3><p style="color:var(--color-ink-secondary);margin:8px 0 18px;">Try another keyword or clear your filters.</p><button type="button" class="btn btn--secondary" id="exp-clear-empty">Reset filters</button></div>`
              : `<div class="${s.layout === 'grid' ? 'heritage-grid' : 'heritage-list'}">${entries.map((e) => this.#renderCard(e, s.layout)).join('')}</div>`
          }
        </div>
      `;

      this.#renderShell('/explore', html);

      document.getElementById('exp-search')?.addEventListener('input', (e) => {
        window.clearTimeout(this.#searchTimer);
        const val = e.target.value;
        this.#searchTimer = window.setTimeout(() => {
          this.#exploreState.search = val;
          void this.#renderExplore();
        }, 200);
      });
      document.getElementById('exp-region')?.addEventListener('change', (e) => {
        this.#exploreState.region = e.target.value;
        void this.#renderExplore();
      });
      document.getElementById('exp-status')?.addEventListener('change', (e) => {
        this.#exploreState.status = e.target.value;
        void this.#renderExplore();
      });
      document.getElementById('exp-sort')?.addEventListener('change', (e) => {
        this.#exploreState.sort = e.target.value;
        void this.#renderExplore();
      });
      document.getElementById('exp-layout-btn')?.addEventListener('click', () => {
        this.#exploreState.layout = this.#exploreState.layout === 'grid' ? 'list' : 'grid';
        void this.#renderExplore();
      });
      this.#rootEl.querySelectorAll('[data-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.#exploreState.category = btn.getAttribute('data-cat') || '';
          void this.#renderExplore();
        });
      });
      ['exp-clear', 'exp-clear-empty'].forEach((id) => {
        document.getElementById(id)?.addEventListener('click', () => {
          this.#exploreState = { category: '', region: '', status: '', search: '', sort: 'risk', layout: 'grid' };
          void this.#renderExplore();
        });
      });
    }

    async #renderStory(slug) {
      let data;
      try {
        data = await this.#api.getStory(slug);
      } catch (err) {
        this.#renderShell(
          '/explore',
          `<div class="container" style="padding:72px 24px;"><div class="empty-state"><h2>Story not found</h2><p style="margin:10px 0 20px;">${this.#esc(err.message)}</p><a href="#/explore" class="btn btn--primary">Back to Archive</a></div></div>`,
        );
        return;
      }

      const { entry, related } = data;
      const saved = this.#savedSlugs.has(entry.slug);
      const meterColor = STATUS_COLORS[entry.preservationStatus];

      const html = `
        <section class="story-hero">
          <img src="${this.#esc(entry.imageUrl)}" alt="${this.#esc(entry.title)}" class="story-hero__img" />
          <div class="story-hero__overlay"></div>
          <div class="container story-hero__inner">
            <a href="#/explore" style="color:rgba(255,255,255,0.85);font-size:0.86rem;">← Back to Sri Lanka Archive</a>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:18px;">
              ${this.#badge(CATEGORY_LABELS[entry.category], 'brass')}
              ${this.#badge(STATUS_LABELS[entry.preservationStatus], entry.preservationStatus, true)}
              ${entry.communitySubmitted ? this.#badge('Community Archive', 'accent') : ''}
            </div>
            <h1 class="story-hero__title">${this.#esc(entry.title)}</h1>
            <p class="story-hero__subtitle">${this.#esc(entry.subtitle)}</p>
            <div class="story-hero__meta">
              <span>📍 ${this.#esc(entry.state)} (${this.#esc(entry.region)} Province) · 📅 ${this.#esc(entry.era)} · ⏱ ${entry.readingTimeMinutes} min read</span>
              <button type="button" class="btn ${saved ? 'btn--primary' : 'btn--inverse'} btn--sm" data-bookmark-slug="${this.#esc(entry.slug)}" data-bookmark-title="${this.#esc(entry.title)}">
                ${saved ? '★ Saved to Collection' : '☆ Save Story'}
              </button>
            </div>
          </div>
        </section>

        <div class="container">
          <div class="narrator-bar" id="narrator-bar">
            <div style="display:flex;align-items:center;gap:14px;">
              <div class="eq-bars" id="eq-bars"><span></span><span></span><span></span><span></span></div>
              <div>
                <div style="font-weight:600;font-size:0.92rem;">🎧 Oral Narration — ${this.#esc(entry.title)}</div>
                <div id="narrator-status" style="font-size:0.78rem;color:var(--color-ink-inverse-muted);">Listen to this chronicle read aloud</div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <select id="narrator-rate" class="filter-select" style="background:var(--color-surface-ink-soft);color:#fff;border-color:rgba(255,255,255,0.2);">
                <option value="0.85">0.85×</option>
                <option value="0.96" selected>1.0×</option>
                <option value="1.15">1.15×</option>
              </select>
              <button type="button" class="btn btn--inverse btn--sm" id="narrator-play">▶ Listen</button>
              <button type="button" class="btn btn--ghost btn--sm" id="narrator-stop" style="color:#fff;display:none;">■ Stop</button>
            </div>
          </div>

          <div class="story-layout">
            <article>
              ${entry.chapters
                .map(
                  (ch, i) => `
                <section class="story-chapter">
                  <div class="story-chapter__num">Chapter 0${i + 1}</div>
                  <h2 class="story-chapter__title">${this.#esc(ch.title)}</h2>
                  <p style="color:var(--color-ink-muted);font-size:0.94rem;margin-top:6px;">${this.#esc(ch.subtitle)}</p>
                  <p class="story-chapter__body">${this.#esc(ch.content)}</p>
                  ${ch.quote ? `<blockquote class="story-quote">“${this.#esc(ch.quote)}”</blockquote>` : ''}
                </section>
              `,
                )
                .join('')}

              <div class="conservation-panels">
                <div class="conservation-box">
                  <h4 style="color:var(--color-endangered);font-family:var(--font-sans);">⚠ Preservation Risks</h4>
                  <ul>${entry.riskFactors.map((r) => `<li>${this.#esc(r)}</li>`).join('')}</ul>
                </div>
                <div class="conservation-box">
                  <h4 style="color:var(--color-thriving);font-family:var(--font-sans);">✓ Active Preservation Efforts</h4>
                  <ul>${entry.preservationEfforts.map((p) => `<li>${this.#esc(p)}</li>`).join('')}</ul>
                </div>
              </div>
            </article>

            <aside>
              <div class="sidebar-card">
                <div class="sidebar-card__heading">Vitality Index</div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-family:var(--font-display);font-size:1.9rem;">${entry.preservationScore} / 100</strong>
                  ${this.#badge(STATUS_LABELS[entry.preservationStatus], entry.preservationStatus, true)}
                </div>
                <div class="vitality-bar"><div class="vitality-bar__fill" style="width:${entry.preservationScore}%;background:${meterColor};"></div></div>
              </div>

              <div class="sidebar-card">
                <div class="sidebar-card__heading">Archival Record</div>
                ${entry.keyFacts.map((f) => `<div class="fact-row"><span style="color:var(--color-ink-muted);">${this.#esc(f.label)}</span><strong>${this.#esc(f.value)}</strong></div>`).join('')}
              </div>

              <div class="sidebar-card">
                <div class="sidebar-card__heading">Tags</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  ${entry.tags.map((t) => this.#badge(`#${t}`, 'neutral')).join('')}
                </div>
              </div>
            </aside>
          </div>

          ${
            related.length > 0
              ? `<section class="section" style="border-top:1px solid var(--color-border);"><div class="section-header"><div><span class="eyebrow">Keep Exploring</span><h2 class="section-title">Related Sri Lankan Stories</h2></div></div><div class="heritage-grid">${related.map((r) => this.#renderCard(r)).join('')}</div></section>`
              : ''
          }
        </div>
      `;

      this.#renderShell('/explore', html);

      // Bind encapsulated NarratorEngine controls
      const playBtn = document.getElementById('narrator-play');
      const stopBtn = document.getElementById('narrator-stop');
      const eq = document.getElementById('eq-bars');
      const st = document.getElementById('narrator-status');
      const rateSel = document.getElementById('narrator-rate');

      this.#narrator.subscribe((status) => {
        if (!playBtn || !stopBtn || !eq || !st) return;
        eq.classList.toggle('is-playing', status === 'playing');
        playBtn.textContent = status === 'playing' ? '⏸ Pause' : status === 'paused' ? '▶ Resume' : '▶ Listen';
        stopBtn.style.display = status === 'playing' || status === 'paused' ? 'inline-flex' : 'none';
        st.textContent =
          status === 'playing'
            ? 'Playing spoken archive summary…'
            : status === 'paused'
              ? 'Paused — press resume to continue'
              : status === 'unsupported'
                ? 'Speech synthesis unavailable in this browser'
                : 'Listen to this chronicle read aloud';
      });

      playBtn?.addEventListener('click', () => {
        if (this.#narrator.status === 'playing') this.#narrator.pause();
        else this.#narrator.play(entry.narrationScript);
      });
      stopBtn?.addEventListener('click', () => this.#narrator.stop());
      rateSel?.addEventListener('change', (e) => {
        this.#narrator.setRate(e.target.value);
        if (this.#narrator.status === 'playing') {
          this.#narrator.stop();
          this.#narrator.play(entry.narrationScript);
        }
      });
    }

    async #renderAtlas() {
      const regions = await this.#api.getRegions();
      if (!this.#atlasRegion && regions.length > 0) this.#atlasRegion = regions[0].region;
      const active = regions.find((r) => r.region === this.#atlasRegion) || regions[0];

      const markers = regions
        .flatMap((group) =>
          group.entries.map((entry) => {
            const isAct = active && group.region === active.region;
            const fill = STATUS_COLORS[entry.preservationStatus];
            return `
              <g class="map-marker" transform="translate(${entry.coordinates.x}, ${entry.coordinates.y})" data-region="${this.#esc(group.region)}" data-tooltip="${this.#esc(entry.title)} — ${this.#esc(entry.state)}">
                ${isAct ? `<circle r="13" fill="${fill}" opacity="0.28" class="marker-pulse"></circle>` : ''}
                <circle r="${isAct ? 9 : 7}" fill="${fill}" stroke="#fff" stroke-width="2.4"></circle>
              </g>
            `;
          }),
        )
        .join('');

      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Geographic Storytelling</span>
            <h1 class="page-hero__title">Interactive Sri Lanka Heritage Atlas</h1>
            <p class="page-hero__desc">Explore living traditions from Jaffna Peninsula to the southern ramparts of Galle Fort.</p>
          </div>
        </section>

        <div class="container">
          <div class="atlas-layout">
            <div class="atlas-map-card">
              <svg viewBox="0 0 440 560" class="atlas-svg" role="img" aria-label="Interactive cultural heritage map of Sri Lanka">
                <defs>
                  <radialGradient id="slGlow" cx="50%" cy="48%" r="55%">
                    <stop offset="0%" stop-color="#F5E6DF" />
                    <stop offset="100%" stop-color="#EDE4D3" />
                  </radialGradient>
                </defs>
                <path d="${SRI_LANKA_OUTLINE}" fill="url(#slGlow)" stroke="#B0892F" stroke-width="2.6" stroke-linejoin="round" />
                <text x="155" y="74" font-size="11" fill="#766c62" font-weight="600">Jaffna</text>
                <text x="195" y="346" font-size="11" fill="#766c62" font-weight="600">Kandy</text>
                <text x="148" y="498" font-size="11" fill="#766c62" font-weight="600">Galle</text>
                ${markers}
              </svg>
              <div class="atlas-map-legend">
                <span><span class="legend-dot" style="background:${STATUS_COLORS.endangered}"></span>Endangered</span>
                <span><span class="legend-dot" style="background:${STATUS_COLORS.vulnerable}"></span>Vulnerable</span>
                <span><span class="legend-dot" style="background:${STATUS_COLORS.thriving}"></span>Thriving</span>
                <strong id="atlas-hover" style="margin-left:auto;color:var(--color-terracotta);"></strong>
              </div>
            </div>

            <div class="atlas-panel">
              <span class="eyebrow">Provincial Directory</span>
              <h2 style="font-size:2.1rem;margin-top:8px;">${active ? `${this.#esc(active.region)} Province` : 'Sri Lanka'}</h2>
              <p style="color:var(--color-ink-secondary);margin-top:6px;font-size:0.94rem;">
                ${active ? `${active.count} documented ${active.count === 1 ? 'story' : 'stories'} across ${this.#esc(active.states.join(', '))}.` : ''}
              </p>
              <div class="category-pills" style="margin:16px 0;">
                ${regions
                  .map(
                    (g) =>
                      `<button type="button" class="pill-btn ${active && g.region === active.region ? 'active' : ''}" data-region-tab="${this.#esc(g.region)}">${this.#esc(g.region)} (${g.count})</button>`,
                  )
                  .join('')}
              </div>
              <div class="atlas-entry-list">
                ${(active ? active.entries : [])
                  .map(
                    (e) => `
                  <a href="#/story/${this.#esc(e.slug)}" class="atlas-entry-card">
                    <img src="${this.#esc(e.imageUrl)}" alt="${this.#esc(e.title)}" />
                    <div>
                      <h4 style="font-size:1.18rem;margin-bottom:4px;">${this.#esc(e.title)}</h4>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        ${this.#badge(CATEGORY_LABELS[e.category], 'indigo')}
                        ${this.#badge(STATUS_LABELS[e.preservationStatus], e.preservationStatus, true)}
                      </div>
                    </div>
                    <span style="color:var(--color-terracotta);font-weight:700;">→</span>
                  </a>
                `,
                  )
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      this.#renderShell('/atlas', html);

      this.#rootEl.querySelectorAll('[data-region-tab], [data-region]').forEach((el) => {
        el.addEventListener('click', () => {
          const region = el.getAttribute('data-region-tab') || el.getAttribute('data-region');
          if (region) {
            this.#atlasRegion = region;
            void this.#renderAtlas();
          }
        });
      });

      const hoverEl = document.getElementById('atlas-hover');
      this.#rootEl.querySelectorAll('[data-tooltip]').forEach((el) => {
        el.addEventListener('mouseenter', () => {
          if (hoverEl) hoverEl.textContent = el.getAttribute('data-tooltip') || '';
        });
        el.addEventListener('mouseleave', () => {
          if (hoverEl) hoverEl.textContent = '';
        });
      });
    }

    async #renderTimeline() {
      const events = await this.#api.getTimeline(this.#timelineCategory);
      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Chronological Journey</span>
            <h1 class="page-hero__title">2,400 Years of Sri Lankan Heritage</h1>
            <p class="page-hero__desc">From Anuradhapura’s ancient tank cascades to Sigiriya, Kandyan arts, and modern digital archiving.</p>
            <div class="category-pills" style="margin-top:20px;">
              <button type="button" class="pill-btn ${this.#timelineCategory === '' ? 'active' : ''}" data-tl-cat="">All Eras</button>
              ${Object.keys(CATEGORY_LABELS)
                .map(
                  (k) =>
                    `<button type="button" class="pill-btn ${this.#timelineCategory === k ? 'active' : ''}" data-tl-cat="${k}">${CATEGORY_LABELS[k]}</button>`,
                )
                .join('')}
            </div>
          </div>
        </section>

        <div class="container">
          <div class="timeline-wrap">
            ${events
              .map(
                (ev) => `
              <div class="timeline-item">
                <span class="timeline-dot ${ev.highlight ? 'is-highlight' : ''}"></span>
                <article class="timeline-card">
                  <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px;">
                    <span class="timeline-year">${this.#esc(ev.yearLabel)}</span>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      ${this.#badge(ev.era, 'brass')}
                      ${this.#badge(CATEGORY_LABELS[ev.category], 'indigo')}
                    </div>
                  </div>
                  <h2 style="font-size:1.65rem;">${this.#esc(ev.title)}</h2>
                  <p style="color:var(--color-ink-secondary);margin-top:8px;">${this.#esc(ev.description)}</p>
                  <div style="display:flex;justify-content:space-between;margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border);font-size:0.84rem;color:var(--color-ink-muted);">
                    <span>${this.#esc(ev.region)} Province</span>
                    ${ev.relatedSlug ? `<a href="#/story/${this.#esc(ev.relatedSlug)}" style="color:var(--color-terracotta);font-weight:600;">Read story →</a>` : ''}
                  </div>
                </article>
              </div>
            `,
              )
              .join('')}
          </div>
        </div>
      `;

      this.#renderShell('/timeline', html);
      this.#rootEl.querySelectorAll('[data-tl-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.#timelineCategory = btn.getAttribute('data-tl-cat') || '';
          void this.#renderTimeline();
        });
      });
    }

    async #renderQuiz() {
      if (this.#quizState.questions.length === 0) {
        this.#quizState.questions = await this.#api.getQuiz(6);
      }

      const qs = this.#quizState;
      const letters = ['A', 'B', 'C', 'D'];
      let bodyHtml = '';

      if (qs.result) {
        const r = qs.result;
        bodyHtml = `
          <div class="quiz-card">
            <div style="text-align:center;padding-bottom:24px;border-bottom:1px solid var(--color-border);">
              <div style="font-size:2.6rem;">🏆</div>
              <div style="margin-top:8px;">${this.#badge(`${r.badge.tier.toUpperCase()} TIER`, 'brass')}</div>
              <div style="font-family:var(--font-display);font-size:3.8rem;font-weight:700;color:var(--color-terracotta);line-height:1;margin-top:10px;">${r.score} / ${r.total}</div>
              <h2 style="font-size:2.1rem;margin-top:10px;">${this.#esc(r.badge.title)}</h2>
              <p style="color:var(--color-ink-secondary);max-width:520px;margin:8px auto 0;">${this.#esc(r.badge.description)}</p>
              <div style="margin-top:22px;display:flex;justify-content:center;gap:12px;">
                <button type="button" class="btn btn--primary" id="quiz-restart">↻ Play Again</button>
                <a href="#/explore" class="btn btn--secondary">Explore Stories</a>
              </div>
            </div>
            ${r.breakdown
              .map((b, i) => {
                const q = qs.questions.find((item) => item.id === b.questionId);
                return `
                  <div class="breakdown-item ${b.correct ? 'is-correct' : 'is-wrong'}">
                    <strong>${b.correct ? '✓' : '✗'} Q${i + 1}. ${this.#esc(q?.question)}</strong>
                    <p style="font-size:0.88rem;color:var(--color-ink-secondary);margin-top:6px;">${this.#esc(b.explanation)}</p>
                    ${b.relatedSlug ? `<a href="#/story/${this.#esc(b.relatedSlug)}" style="display:inline-block;margin-top:6px;font-size:0.82rem;font-weight:600;color:var(--color-terracotta);">Read related story →</a>` : ''}
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      } else {
        const q = qs.questions[qs.index];
        const answeredCount = Object.keys(qs.answers).length;
        const pct = Math.round(((qs.index + 1) / qs.questions.length) * 100);
        bodyHtml = `
          <div class="quiz-card">
            <div style="display:flex;justify-content:space-between;font-size:0.84rem;color:var(--color-ink-muted);font-weight:600;">
              <span>Question ${qs.index + 1} of ${qs.questions.length}</span>
              <span>${answeredCount} answered</span>
            </div>
            <div class="quiz-progress-bar"><div class="quiz-progress-bar__fill" style="width:${pct}%;"></div></div>
            <div style="display:flex;gap:8px;margin-bottom:12px;">
              ${this.#badge(CATEGORY_LABELS[q.category], 'indigo')}
              ${this.#badge(q.difficulty, 'neutral')}
            </div>
            <h2 style="font-size:1.95rem;line-height:1.25;">${this.#esc(q.question)}</h2>
            <div class="quiz-options">
              ${q.options
                .map(
                  (opt, idx) => `
                <button type="button" class="quiz-option ${qs.answers[q.id] === idx ? 'selected' : ''}" data-quiz-opt="${idx}">
                  <span class="quiz-option__letter">${letters[idx]}</span>
                  <span>${this.#esc(opt)}</span>
                </button>
              `,
                )
                .join('')}
            </div>
            <div style="display:flex;justify-content:space-between;margin-top:26px;padding-top:18px;border-top:1px solid var(--color-border);">
              <button type="button" class="btn btn--ghost" id="quiz-prev" ${qs.index === 0 ? 'disabled' : ''}>← Previous</button>
              ${
                qs.index < qs.questions.length - 1
                  ? `<button type="button" class="btn btn--primary" id="quiz-next" ${qs.answers[q.id] === undefined ? 'disabled' : ''}>Next →</button>`
                  : `<button type="button" class="btn btn--primary" id="quiz-submit" ${answeredCount < qs.questions.length ? 'disabled' : ''}>Reveal Score 🏆</button>`
              }
            </div>
          </div>
        `;
      }

      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Interactive Challenge</span>
            <h1 class="page-hero__title">Test Your Sri Lankan Roots</h1>
            <p class="page-hero__desc">Explore how deeply you know ancient reservoirs, Kandyan rituals, crafts, and folk songs.</p>
          </div>
        </section>
        <div class="container"><div class="quiz-container">${bodyHtml}</div></div>
      `;

      this.#renderShell('/quiz', html);

      this.#rootEl.querySelectorAll('[data-quiz-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const q = this.#quizState.questions[this.#quizState.index];
          this.#quizState.answers[q.id] = Number(btn.getAttribute('data-quiz-opt'));
          void this.#renderQuiz();
        });
      });
      document.getElementById('quiz-prev')?.addEventListener('click', () => {
        this.#quizState.index = Math.max(0, this.#quizState.index - 1);
        void this.#renderQuiz();
      });
      document.getElementById('quiz-next')?.addEventListener('click', () => {
        this.#quizState.index = Math.min(this.#quizState.questions.length - 1, this.#quizState.index + 1);
        void this.#renderQuiz();
      });
      document.getElementById('quiz-submit')?.addEventListener('click', async () => {
        const answers = this.#quizState.questions.map((q) => ({
          questionId: q.id,
          selectedIndex: this.#quizState.answers[q.id] ?? -1,
        }));
        this.#quizState.result = await this.#api.scoreQuiz(answers);
        void this.#renderQuiz();
      });
      document.getElementById('quiz-restart')?.addEventListener('click', async () => {
        this.#quizState = { questions: await this.#api.getQuiz(6), index: 0, answers: {}, result: null };
        void this.#renderQuiz();
      });
    }

    async #renderContribute() {
      const submissions = await this.#api.listSubmissions();
      const pendingCount = submissions.filter((s) => s.status === 'pending').length;

      const body =
        this.#contributeTab === 'submit'
          ? `
            <div class="form-card">
              <form id="sub-form">
                <div class="form-grid">
                  <div class="form-field"><label>Tradition / Heritage Title *</label><input name="title" required minlength="3" placeholder="e.g., Dumbara Cane Weaving" /></div>
                  <div class="form-field"><label>Category *</label><select name="category">${Object.keys(CATEGORY_LABELS).map((k) => `<option value="${k}">${CATEGORY_LABELS[k]}</option>`).join('')}</select></div>
                  <div class="form-field full"><label>Short Headline *</label><input name="subtitle" required minlength="5" placeholder="One line capturing why this heritage matters" /></div>
                  <div class="form-field"><label>District *</label><input name="state" required placeholder="e.g., Kandy District" /></div>
                  <div class="form-field"><label>Province *</label><select name="region"><option>Central</option><option>South</option><option>North</option><option>North Central</option><option>West</option><option>East</option><option>Uva</option><option>Sabaragamuwa</option><option>North Western</option></select></div>
                  <div class="form-field"><label>Era *</label><input name="era" required placeholder="e.g., 17th Century CE — Present" /></div>
                  <div class="form-field"><label>Preservation Status *</label><select name="preservationStatus"><option value="endangered">Endangered</option><option value="vulnerable" selected>Vulnerable</option><option value="thriving">Thriving</option></select></div>
                  <div class="form-field full"><label>Cultural Story & Techniques *</label><textarea name="story" required minlength="30" placeholder="Share origins, tools, songs, and community significance..."></textarea></div>
                  <div class="form-field full"><label>Preservation Risks *</label><input name="riskNotes" required minlength="8" placeholder="What threatens this tradition today?" /></div>
                  <div class="form-field"><label>Your Name *</label><input name="contributorName" required placeholder="Contributor name" /></div>
                  <div class="form-field"><label>Your City / Town *</label><input name="contributorLocation" required placeholder="e.g., Matale" /></div>
                </div>
                <div style="display:flex;justify-content:flex-end;margin-top:24px;">
                  <button type="submit" class="btn btn--primary btn--lg">Submit to Archive</button>
                </div>
              </form>
            </div>
          `
          : submissions
              .map(
                (item) => `
              <article class="submission-card">
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                  ${this.#badge(CATEGORY_LABELS[item.category], 'indigo')}
                  ${this.#badge(STATUS_LABELS[item.preservationStatus], item.preservationStatus, true)}
                  ${this.#badge(item.status, item.status === 'approved' ? 'thriving' : item.status === 'rejected' ? 'endangered' : 'brass')}
                </div>
                <h3 style="font-size:1.6rem;">${this.#esc(item.title)}</h3>
                <p style="color:var(--color-ink-secondary);margin-top:4px;">${this.#esc(item.subtitle)}</p>
                <p style="color:var(--color-ink-secondary);font-size:0.92rem;margin-top:12px;white-space:pre-line;">${this.#esc(item.story)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-top:14px;padding-top:12px;border-top:1px solid var(--color-border);font-size:0.84rem;color:var(--color-ink-muted);">
                  <span>Documented by <strong>${this.#esc(item.contributorName)}</strong> (${this.#esc(item.contributorLocation)})</span>
                  <div style="display:flex;gap:8px;">
                    ${
                      item.status === 'pending'
                        ? `<button type="button" class="btn btn--primary btn--sm" data-review-id="${this.#esc(item.id)}" data-review-status="approved">✓ Approve & Publish</button>
                           <button type="button" class="btn btn--secondary btn--sm" data-review-id="${this.#esc(item.id)}" data-review-status="rejected">✗ Reject</button>`
                        : item.status === 'approved' && item.promotedSlug
                          ? `<a href="#/story/${this.#esc(item.promotedSlug)}" class="btn btn--secondary btn--sm">Open Published Story →</a>`
                          : ''
                    }
                  </div>
                </div>
              </article>
            `,
              )
              .join('');

      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Community Stewardship</span>
            <h1 class="page-hero__title">Preserve a Sri Lankan Tradition</h1>
            <p class="page-hero__desc">Submit a local craft, song, festival, or historic place. Approved entries appear immediately in the live archive.</p>
          </div>
        </section>
        <div class="container">
          <div class="contribute-wrap">
            <div class="mode-tabs">
              <button type="button" class="mode-tab ${this.#contributeTab === 'submit' ? 'active' : ''}" id="tab-submit">Submit Heritage</button>
              <button type="button" class="mode-tab ${this.#contributeTab === 'curator' ? 'active' : ''}" id="tab-curator">Curator Review (${pendingCount} pending)</button>
            </div>
            ${body}
          </div>
        </div>
      `;

      this.#renderShell('/contribute', html);

      document.getElementById('tab-submit')?.addEventListener('click', () => {
        this.#contributeTab = 'submit';
        void this.#renderContribute();
      });
      document.getElementById('tab-curator')?.addEventListener('click', () => {
        this.#contributeTab = 'curator';
        void this.#renderContribute();
      });

      document.getElementById('sub-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const payload = Object.fromEntries(fd.entries());
        try {
          await this.#api.createSubmission(payload);
          this.#toast.show('Submission received! View it in Curator Review.', 'success');
          this.#contributeTab = 'curator';
          void this.#renderContribute();
        } catch (err) {
          this.#toast.show(err.message || 'Could not save submission.', 'error');
        }
      });

      this.#rootEl.querySelectorAll('[data-review-id]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-review-id');
          const status = btn.getAttribute('data-review-status');
          await this.#api.reviewSubmission(id, status);
          this.#toast.show(
            status === 'approved' ? 'Approved & published to the Sri Lanka Archive!' : 'Submission marked rejected.',
            status === 'approved' ? 'success' : 'info',
          );
          void this.#renderContribute();
        });
      });
    }

    async #renderCollection() {
      const data = await this.#api.getBookmarks();
      const html = `
        <section class="page-hero">
          <div class="container">
            <span class="eyebrow">Personal Archive</span>
            <h1 class="page-hero__title">Saved Heritage Collection</h1>
            <p class="page-hero__desc">Stories you bookmark are persisted automatically across sessions.</p>
          </div>
        </section>
        <div class="container" style="padding:36px 24px 72px;">
          ${
            data.entries.length === 0
              ? `<div class="empty-state"><h3>Your collection is empty</h3><p style="color:var(--color-ink-secondary);margin:8px 0 20px;">Tap the star icon on any heritage story to build your own Sri Lankan cultural archive.</p><a href="#/explore" class="btn btn--primary">Browse Archive</a></div>`
              : `<div class="heritage-grid">${data.entries.map((e) => this.#renderCard(e)).join('')}</div>`
          }
        </div>
      `;
      this.#renderShell('/collection', html);
    }
  }

  // Bootstrap application
  document.addEventListener('DOMContentLoaded', () => {
    const rootEl = document.getElementById('app');
    const agentRoot = document.getElementById('agent-root');
    if (!rootEl || !root.Urumaya?.SeedData) return;

    const api = new root.Urumaya.ArchiveService(root.Urumaya.SeedData);
    const toast = new root.Urumaya.ToastService();
    const narrator = new root.Urumaya.NarratorEngine();
    const app = new UrumayaApp(rootEl, api, toast, narrator);
    void app.start();

    if (agentRoot && root.Urumaya.HeritageAgent && root.Urumaya.AgentWidget) {
      const heritageAgent = new root.Urumaya.HeritageAgent(api);
      const widget = new root.Urumaya.AgentWidget(agentRoot, heritageAgent, async (action) => {
        if (action.type === 'navigate' && action.target) {
          window.location.hash = action.target;
          return;
        }
        if (action.type === 'bookmark' && action.target) {
          const added = await api.toggleBookmark(action.target);
          toast.show(
            added ? 'Saved story to your collection!' : 'Removed story from collection.',
            added ? 'success' : 'info',
          );
          window.dispatchEvent(new Event('hashchange'));
          return;
        }
        if (action.type === 'narrate' && action.target) {
          narrator.play(action.target);
          toast.show('Playing oral narration…', 'info');
        }
      });
      widget.mount();
    }
  });
})(window);
