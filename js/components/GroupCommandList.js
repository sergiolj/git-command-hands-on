import { escapeHtml } from '../utils/html.js';

/** Lista os comandos do assunto que está no centro do menu em arco. */
export class GroupCommandList {
  #sectionElement;
  #headerElement;
  #commandsElement;
  #onCommandSelected;

  constructor({ sectionElement, headerElement, commandsElement }, { onCommandSelected }) {
    this.#sectionElement = sectionElement;
    this.#headerElement = headerElement;
    this.#commandsElement = commandsElement;
    this.#onCommandSelected = onCommandSelected;
    this.#commandsElement.addEventListener('click', (event) => this.#handleClick(event));
  }

  show(group, { selectedCommandName = null, relatedCommandNames = [] } = {}) {
    const relatedNames = new Set(relatedCommandNames);
    this.#sectionElement.dataset.group = group.id;
    this.#headerElement.innerHTML = `
      <h2 class="group-command-list__title">${escapeHtml(group.title)}</h2>
      <p class="group-command-list__purpose">${escapeHtml(group.purpose)}</p>`;
    this.#commandsElement.innerHTML = group.commands
      .map((command) => this.#renderCommandChip(command, {
        isSelected: command.name === selectedCommandName,
        isRelated: relatedNames.has(command.name),
      }))
      .join('');
  }

  markSelectedCommand(commandName) {
    for (const chip of this.#commandsElement.querySelectorAll('.command-chip')) {
      chip.setAttribute('aria-pressed', String(chip.dataset.commandName === commandName));
    }
  }

  #renderCommandChip(command, { isSelected, isRelated }) {
    const name = escapeHtml(command.name);
    const relatedClass = isRelated ? ' command-chip--related' : '';
    return `
      <li>
        <button class="command-chip${relatedClass}" type="button" data-command-name="${name}"
                aria-pressed="${isSelected}" title="${escapeHtml(command.summary)}">
          <code class="command-chip__name">${name}</code>
          <span class="risk-marker risk-marker--${command.risk.id}" role="img" aria-label="${escapeHtml(command.risk.label)}"></span>
        </button>
      </li>`;
  }

  #handleClick(event) {
    const chip = event.target.closest('.command-chip');
    if (chip) {
      this.#onCommandSelected(chip.dataset.commandName);
    }
  }
}
