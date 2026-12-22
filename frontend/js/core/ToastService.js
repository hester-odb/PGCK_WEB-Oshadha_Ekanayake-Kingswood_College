(function (root) {
  'use strict';

  /**
   * Encapsulates transient toast notifications rendered into #toast-stack.
   */
  class ToastService {
    #container = null;

    #ensureContainer() {
      if (!this.#container) {
        this.#container = document.getElementById('toast-stack');
      }
      return this.#container;
    }

    show(message, tone = 'info') {
      const container = this.#ensureContainer();
      if (!container) return;

      const el = document.createElement('div');
      el.className = `toast toast--${tone}`;
      el.textContent = message;
      container.appendChild(el);

      window.setTimeout(() => {
        el.remove();
      }, 3200);
    }
  }

  root.Urumaya = root.Urumaya || {};
  root.Urumaya.ToastService = ToastService;
})(window);
