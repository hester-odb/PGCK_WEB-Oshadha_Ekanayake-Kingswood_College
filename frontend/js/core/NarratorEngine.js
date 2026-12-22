(function (root) {
  'use strict';

  /**
   * Encapsulates Web Speech API oral narration with private state and subscription callbacks.
   */
  class NarratorEngine {
    #status = 'idle';
    #rate = 0.96;
    #listeners = new Set();
    #utterance = null;

    constructor() {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        this.#status = 'unsupported';
      }
    }

    get status() {
      return this.#status;
    }

    get rate() {
      return this.#rate;
    }

    subscribe(listener) {
      this.#listeners.add(listener);
      listener(this.#status);
      return () => this.#listeners.delete(listener);
    }

    setRate(rate) {
      this.#rate = Math.min(1.5, Math.max(0.75, Number(rate) || 0.96));
    }

    play(text) {
      if (this.#status === 'unsupported') return;
      const synth = window.speechSynthesis;
      if (this.#status === 'paused' && this.#utterance) {
        synth.resume();
        this.#emit('playing');
        return;
      }

      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = this.#rate;
      utterance.pitch = 1.0;

      const voices = synth.getVoices();
      const preferred =
        voices.find((v) => /en-LK|en-IN/i.test(v.lang)) ||
        voices.find((v) => /en-GB|en-US/i.test(v.lang));
      if (preferred) utterance.voice = preferred;

      utterance.onstart = () => this.#emit('playing');
      utterance.onpause = () => this.#emit('paused');
      utterance.onresume = () => this.#emit('playing');
      utterance.onend = () => {
        this.#utterance = null;
        this.#emit('idle');
      };
      utterance.onerror = () => {
        this.#utterance = null;
        this.#emit('idle');
      };

      this.#utterance = utterance;
      synth.speak(utterance);
    }

    pause() {
      if (this.#status !== 'playing') return;
      window.speechSynthesis.pause();
      this.#emit('paused');
    }

    stop() {
      if (this.#status === 'unsupported') return;
      window.speechSynthesis.cancel();
      this.#utterance = null;
      this.#emit('idle');
    }

    #emit(nextStatus) {
      this.#status = nextStatus;
      this.#listeners.forEach((fn) => fn(nextStatus));
    }
  }

  root.Urumaya = root.Urumaya || {};
  root.Urumaya.NarratorEngine = NarratorEngine;
})(window);
