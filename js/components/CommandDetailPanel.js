import { escapeHtml } from '../utils/html.js';

const REVEALED_CLASS = 'command-detail--revealed';

/**
 * Painel com a explicação completa de um comando:
 * sintaxe, situações de uso, exemplos, avisos e comandos relacionados.
 */
export class CommandDetailPanel {
  #panelElement;
  #onRelatedCommandSelected;

  constructor(panelElement, { onRelatedCommandSelected }) {
    this.#panelElement = panelElement;
    this.#onRelatedCommandSelected = onRelatedCommandSelected;
    this.#panelElement.addEventListener('click', (event) => this.#handleClick(event));
  }

  show({ command, group, detail }, { reveal }) {
    this.#panelElement.dataset.group = group.id;
    this.#panelElement.innerHTML = `
      <div class="command-detail__body">
        ${this.#renderHeader(command, group)}
        ${detail ? this.#renderDetail(detail) : this.#renderPlaceholder()}
      </div>`;
    this.#panelElement.scrollTop = 0;
    if (reveal) {
      this.#panelElement.classList.add(REVEALED_CLASS);
    }
  }

  hide() {
    this.#panelElement.classList.remove(REVEALED_CLASS);
  }

  #renderHeader(command, group) {
    return `
      <header class="command-detail__header">
        <div class="command-detail__top-row">
          <p class="command-detail__group">
            <span class="command-detail__group-dot" aria-hidden="true"></span>
            ${escapeHtml(group.title)}
          </p>
          <button class="command-detail__close" type="button" data-action="close-detail">Fechar</button>
        </div>
        <h2 class="command-detail__name">${escapeHtml(command.name)}</h2>
        <span class="risk-badge risk-badge--${command.risk.id}" title="${escapeHtml(command.risk.description)}">
          <span class="risk-marker risk-marker--${command.risk.id}" aria-hidden="true"></span>
          ${escapeHtml(command.risk.label)}
        </span>
        <p class="command-detail__summary">${escapeHtml(command.summary)}</p>
      </header>`;
  }

  #renderDetail(detail) {
    return `
      <section class="detail-section">
        <h3 class="detail-section__title">Sintaxe</h3>
        ${this.#renderCodeBlock(detail.syntax)}
      </section>

      <section class="detail-section">
        <h3 class="detail-section__title">Quando usar</h3>
        <ul class="usage-situation-list">
          ${detail.usageSituations.map((situation) => this.#renderUsageSituation(situation)).join('')}
        </ul>
      </section>

      <section class="detail-section">
        <h3 class="detail-section__title">Exemplos</h3>
        <ol class="example-list">
          ${detail.examples.map((example) => this.#renderExample(example)).join('')}
        </ol>
      </section>

      ${detail.warning ? this.#renderWarning(detail.warning) : ''}

      <section class="detail-section">
        <h3 class="detail-section__title">Comandos relacionados</h3>
        <ul class="related-command-list">
          ${detail.relatedCommandNames.map((name) => this.#renderRelatedCommand(name)).join('')}
        </ul>
      </section>`;
  }

  #renderUsageSituation(situation) {
    return `
      <li class="usage-situation">
        <p class="usage-situation__title">${escapeHtml(situation.title)}</p>
        <p class="usage-situation__explanation">${escapeHtml(situation.explanation)}</p>
        <ul class="keyword-list" aria-label="Palavras-chave">
          ${situation.keywords.map((keyword) => `<li class="keyword-tag">${escapeHtml(keyword)}</li>`).join('')}
        </ul>
      </li>`;
  }

  #renderExample(example) {
    return `
      <li class="example">
        <p class="example__description">${escapeHtml(example.description)}</p>
        ${this.#renderCodeBlock(example.code)}
      </li>`;
  }

  #renderCodeBlock(code) {
    return `
      <div class="code-block">
        <pre class="code-block__content"><code>${escapeHtml(code)}</code></pre>
        <button class="code-block__copy" type="button" data-action="copy-code">Copiar</button>
      </div>`;
  }

  #renderWarning(warning) {
    return `
      <aside class="detail-warning" role="note">
        <p class="detail-warning__title">${escapeHtml(warning.title)}</p>
        <p>${escapeHtml(warning.text)}</p>
      </aside>`;
  }

  #renderRelatedCommand(commandName) {
    return `
      <li>
        <button class="related-command" type="button" data-related-command="${escapeHtml(commandName)}">
          ${escapeHtml(commandName)}
        </button>
      </li>`;
  }

  #renderPlaceholder() {
    return `
      <p class="detail-placeholder">
        Protótipo: a sintaxe, as situações de uso e os exemplos deste comando ainda serão escritos.
        Veja <strong>git commit --amend</strong>, <strong>git reset --soft</strong> ou
        <strong>git pull --rebase</strong> para o conteúdo completo.
      </p>`;
  }

  #handleClick(event) {
    const relatedButton = event.target.closest('[data-related-command]');
    if (relatedButton) {
      this.#onRelatedCommandSelected(relatedButton.dataset.relatedCommand);
      return;
    }

    const actionButton = event.target.closest('[data-action]');
    if (actionButton?.dataset.action === 'close-detail') {
      this.hide();
    } else if (actionButton?.dataset.action === 'copy-code') {
      this.#copyCode(actionButton);
    }
  }

  async #copyCode(copyButton) {
    const codeText = copyButton.closest('.code-block').querySelector('code').textContent;
    try {
      await navigator.clipboard.writeText(codeText);
      copyButton.textContent = 'Copiado';
    } catch {
      copyButton.textContent = 'Selecione e copie';
    }
    setTimeout(() => { copyButton.textContent = 'Copiar'; }, 1600);
  }
}
