import { escapeHtml } from '../utils/html.js';

/**
 * Busca por situação de uso.
 * No protótipo, as situações comuns já funcionam como atalhos;
 * a busca por palavras-chave digitadas ainda não está implementada.
 */
export class SituationFinder {
  #formElement;
  #inputElement;
  #listElement;
  #activeSituationElement;
  #situations;
  #onSituationSelected;
  #onSituationCleared;

  constructor({ formElement, inputElement, listElement, activeSituationElement }, situations, callbacks) {
    this.#formElement = formElement;
    this.#inputElement = inputElement;
    this.#listElement = listElement;
    this.#activeSituationElement = activeSituationElement;
    this.#situations = situations;
    this.#onSituationSelected = callbacks.onSituationSelected;
    this.#onSituationCleared = callbacks.onSituationCleared;

    this.#formElement.addEventListener('submit', (event) => this.#handleSearchSubmit(event));
    this.#listElement.addEventListener('click', (event) => this.#handleSituationClick(event));
    this.#activeSituationElement.addEventListener('click', (event) => this.#handleClearClick(event));
  }

  render() {
    this.#listElement.innerHTML = this.#situations
      .map((situation) => `
        <li>
          <button class="situation-chip" type="button" data-situation-id="${situation.id}" aria-pressed="false">
            ${escapeHtml(situation.question)}
          </button>
        </li>`)
      .join('');
  }

  showActiveSituation(situation) {
    this.#markPressedChip(situation.id);
    const commandCount = situation.commandNames.length;
    this.#showBanner(`
      Situação: <strong>${escapeHtml(situation.question)}</strong>.
      ${commandCount} comandos relacionados; o mais indicado está aberto abaixo.`);
  }

  clearActiveSituation() {
    this.#markPressedChip(null);
    this.#activeSituationElement.hidden = true;
  }

  #showBanner(messageHtml) {
    this.#activeSituationElement.innerHTML = `
      <div class="active-situation__content">
        <p class="active-situation__text">${messageHtml}</p>
        <button class="active-situation__clear" type="button" data-action="clear-situation">Limpar</button>
      </div>`;
    this.#activeSituationElement.hidden = false;
  }

  #markPressedChip(situationId) {
    for (const chip of this.#listElement.querySelectorAll('.situation-chip')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.situationId === situationId));
    }
  }

  #handleSituationClick(event) {
    const chip = event.target.closest('.situation-chip');
    if (!chip) return;
    const situation = this.#situations.find((candidate) => candidate.id === chip.dataset.situationId);
    this.#onSituationSelected(situation);
  }

  #handleClearClick(event) {
    if (event.target.closest('[data-action="clear-situation"]')) {
      this.#onSituationCleared();
    }
  }

  #handleSearchSubmit(event) {
    event.preventDefault();
    const query = this.#inputElement.value.trim();
    if (!query) return;
    this.#markPressedChip(null);
    this.#showBanner(`
      Busca por <strong>"${escapeHtml(query)}"</strong>: a busca por palavras-chave
      entra na próxima etapa. Por enquanto, use as situações comuns acima.`);
  }
}
