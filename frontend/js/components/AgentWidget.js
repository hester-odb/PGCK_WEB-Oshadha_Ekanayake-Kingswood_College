(function (root) {
  'use strict';

  /**
   * Encapsulates the floating AI Heritage Guide ("Kala") chat drawer widget.
   * Mounts independently into #agent-root so hash route re-renders never reset chat history.
   */
  class AgentWidget {
    #container;
    #agent;
    #onAction;
    #open = false;
    #busy = false;
    #messages = [];

    constructor(containerEl, heritageAgent, onAction) {
      this.#container = containerEl;
      this.#agent = heritageAgent;
      this.#onAction = onAction;
      this.#messages = [
        {
          role: 'assistant',
          text: 'Ayubowan! I’m Kala, your URUMAYA AI Heritage Guide. Ask me about Sri Lankan crafts, historic sites, endangered traditions, or let me guide you around the archive.',
          toolsUsed: ['Heritage Guide'],
          actions: [
            { label: 'Sri Lanka Atlas', type: 'navigate', target: '#/atlas' },
            { label: 'Heritage Quiz', type: 'navigate', target: '#/quiz' },
          ],
          suggestions: this.#agent.getDefaultSuggestions(),
          source: 'ready',
        },
      ];
    }

    mount() {
      this.#render();
    }

    #esc(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    #render() {
      if (!this.#container) return;
      const latest = this.#messages[this.#messages.length - 1];
      const suggestions = latest && latest.role === 'assistant' && Array.isArray(latest.suggestions)
        ? latest.suggestions
        : [];

      this.#container.innerHTML = `
        <div class="agent-widget ${this.#open ? 'is-open' : ''}">
          ${
            this.#open
              ? `
            <section class="agent-drawer" role="dialog" aria-label="Kala Heritage AI Guide">
              <header class="agent-header">
                <div class="agent-header__info">
                  <span class="agent-avatar" aria-hidden="true">✦</span>
                  <div>
                    <div class="agent-header__title">Kala · AI Heritage Guide</div>
                    <div class="agent-header__sub">Ask, explore, bookmark & listen</div>
                  </div>
                </div>
                <button type="button" class="agent-close" id="agent-close-btn" aria-label="Close AI Guide">✕</button>
              </header>

              <div class="agent-messages" id="agent-messages">
                ${this.#messages
                  .map(
                    (msg) => `
                  <div class="agent-msg agent-msg--${msg.role}">
                    ${
                      msg.role === 'assistant' && msg.toolsUsed?.length
                        ? `<div class="agent-tools">${msg.toolsUsed
                            .map((t) => `<span class="agent-tool-pill">⚡ ${this.#esc(t)}</span>`)
                            .join('')}${msg.source === 'gemini' ? '<span class="agent-tool-pill is-ai">Gemini</span>' : ''}</div>`
                        : ''
                    }
                    <p class="agent-msg__text">${this.#esc(msg.text)}</p>
                    ${
                      msg.actions?.length
                        ? `<div class="agent-actions">${msg.actions
                            .map(
                              (act, idx) =>
                                `<button type="button" class="agent-action-btn" data-msg-action="${idx}" data-action-type="${this.#esc(act.type)}" data-action-target="${this.#esc(act.target)}" data-action-slug="${this.#esc(act.slug || '')}">${this.#esc(act.label)} ${act.type === 'navigate' ? '→' : act.type === 'bookmark' ? '☆' : '▶'}</button>`,
                            )
                            .join('')}</div>`
                        : ''
                    }
                  </div>
                `,
                  )
                  .join('')}
                ${this.#busy ? `<div class="agent-msg agent-msg--assistant"><p class="agent-msg__text agent-thinking">Searching Sri Lanka archive…</p></div>` : ''}
              </div>

              ${
                suggestions.length > 0 && !this.#busy
                  ? `<div class="agent-suggestions">${suggestions
                      .map((s) => `<button type="button" class="agent-chip" data-agent-chip="${this.#esc(s)}">${this.#esc(s)}</button>`)
                      .join('')}</div>`
                  : ''
              }

              <form class="agent-input-row" id="agent-form">
                <input type="text" id="agent-input" placeholder="Ask Kala about Sri Lankan heritage…" autocomplete="off" ${this.#busy ? 'disabled' : ''} />
                <button type="submit" class="btn btn--primary btn--sm" ${this.#busy ? 'disabled' : ''}>Send</button>
              </form>
            </section>
          `
              : ''
          }

          <button type="button" class="agent-fab" id="agent-fab-btn" aria-expanded="${this.#open}" aria-label="Open Kala AI Heritage Guide">
            <span class="agent-fab__icon" aria-hidden="true">${this.#open ? '✕' : '✦'}</span>
            <span class="agent-fab__label">${this.#open ? 'Close' : 'Ask AI Guide'}</span>
          </button>
        </div>
      `;

      document.getElementById('agent-fab-btn')?.addEventListener('click', () => {
        this.#open = !this.#open;
        this.#render();
        if (this.#open) {
          window.setTimeout(() => document.getElementById('agent-input')?.focus(), 40);
        }
      });

      document.getElementById('agent-close-btn')?.addEventListener('click', () => {
        this.#open = false;
        this.#render();
      });

      document.getElementById('agent-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('agent-input');
        const text = input?.value?.trim();
        if (!text || this.#busy) return;
        void this.#send(text);
      });

      this.#container.querySelectorAll('[data-agent-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const text = btn.getAttribute('data-agent-chip');
          if (text && !this.#busy) void this.#send(text);
        });
      });

      this.#container.querySelectorAll('[data-action-type]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-action-type');
          const target = btn.getAttribute('data-action-target') || '';
          const slug = btn.getAttribute('data-action-slug') || '';
          if (typeof this.#onAction === 'function') {
            void this.#onAction({ type, target, slug });
          }
        });
      });

      const scrollBox = document.getElementById('agent-messages');
      if (scrollBox) scrollBox.scrollTop = scrollBox.scrollHeight;
    }

    async #send(text) {
      this.#messages.push({ role: 'user', text });
      this.#busy = true;
      this.#render();

      const reply = await this.#agent.ask(text);
      this.#messages.push({
        role: 'assistant',
        text: reply.reply,
        toolsUsed: reply.toolsUsed,
        actions: reply.actions,
        suggestions: reply.suggestions,
        source: reply.source,
      });
      this.#busy = false;
      this.#render();
    }
  }

  root.Urumaya = root.Urumaya || {};
  root.Urumaya.AgentWidget = AgentWidget;
})(window);
