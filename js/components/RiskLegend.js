import { escapeHtml } from '../utils/html.js';

/** Legenda que explica os marcadores de risco usados no mapa. */
export class RiskLegend {
  #listElement;
  #riskLevels;

  constructor(listElement, riskLevels) {
    this.#listElement = listElement;
    this.#riskLevels = Object.values(riskLevels);
  }

  render() {
    this.#listElement.innerHTML = this.#riskLevels
      .map((risk) => `
        <li class="risk-legend__item" title="${escapeHtml(risk.description)}">
          <span class="risk-marker risk-marker--${risk.id}" aria-hidden="true"></span>
          ${escapeHtml(risk.label)}
        </li>`)
      .join('');
  }
}
