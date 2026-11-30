import { escapeHtml } from '../utils/html.js';

const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
const ARC_BULGE_RATIO = 0.42;
const ITEM_SPACING_IN_REM = 4.4;
const COMPACT_ITEM_SPACING_IN_REM = 3.4;
const COMPACT_LAYOUT_QUERY = '(max-width: 720px)';
const OPACITY_LOSS_PER_STEP = 0.14;
const MINIMUM_OPACITY = 0.3;

/**
 * Menu de assuntos disposto sobre um arco de circunferência.
 * A corda do arco é a borda esquerda do menu (do canto superior ao inferior);
 * o assunto ativo fica no ponto mais à direita do arco, no meio da altura.
 */
export class ArcMenu {
  #navElement;
  #trackElement;
  #listElement;
  #groups;
  #activeGroupId;
  #onGroupSelected;

  constructor({ navElement, trackElement, listElement }, groups, { onGroupSelected }) {
    this.#navElement = navElement;
    this.#trackElement = trackElement;
    this.#listElement = listElement;
    this.#groups = groups;
    this.#activeGroupId = groups[0].id;
    this.#onGroupSelected = onGroupSelected;

    this.#listElement.addEventListener('click', (event) => this.#handleClick(event));
    new ResizeObserver(() => this.#layOutItems()).observe(this.#navElement);
  }

  render() {
    this.#listElement.innerHTML = this.#groups
      .map((group) => `
        <li>
          <button class="arc-menu__item" type="button" data-group="${group.id}" aria-current="false">
            <span class="arc-menu__circle" aria-hidden="true"></span>
            <span class="arc-menu__label">${escapeHtml(group.title)}</span>
          </button>
        </li>`)
      .join('');
    this.#layOutItems();
  }

  setActiveGroup(groupId) {
    this.#activeGroupId = groupId;
    this.#layOutItems();
  }

  #layOutItems() {
    const geometry = this.#measureArc();
    this.#drawTrack(geometry);

    const activeIndex = this.#groups.findIndex((group) => group.id === this.#activeGroupId);
    const angleStep = this.#itemSpacingInPixels() / geometry.radius;

    for (const [index, item] of this.#allItems().entries()) {
      const stepsFromActive = index - activeIndex;
      const point = this.#pointOnArc(geometry, stepsFromActive * angleStep);
      const isActive = stepsFromActive === 0;

      item.style.setProperty('--item-x', `${point.x}px`);
      item.style.setProperty('--item-y', `${point.y}px`);
      const opacity = this.#opacityFor(stepsFromActive);
      item.style.setProperty('--item-opacity', opacity);
      item.style.setProperty('--item-emphasis', `${Math.round(opacity * 100)}%`);
      item.classList.toggle('arc-menu__item--active', isActive);
      item.setAttribute('aria-current', String(isActive));
      item.tabIndex = this.#isInsideMenu(point, geometry) ? 0 : -1;
    }
  }

  #measureArc() {
    const width = this.#navElement.clientWidth;
    const height = this.#navElement.clientHeight;
    const bulge = width * ARC_BULGE_RATIO;
    const halfChord = height / 2;
    const radius = (bulge ** 2 + halfChord ** 2) / (2 * bulge);
    return {
      width,
      height,
      bulge,
      radius,
      centerX: bulge - radius,
      centerY: halfChord,
    };
  }

  #pointOnArc(geometry, angle) {
    return {
      x: geometry.centerX + geometry.radius * Math.cos(angle),
      y: geometry.centerY + geometry.radius * Math.sin(angle),
    };
  }

  #drawTrack(geometry) {
    const { width, height, radius, bulge } = geometry;
    const arcPath = `M 0 0 A ${radius} ${radius} 0 0 1 0 ${height}`;
    const activeGroupAttribute = escapeHtml(this.#activeGroupId);

    this.#trackElement.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.#trackElement.innerHTML = `
      <path class="arc-menu__track-fill" d="${arcPath} Z"></path>
      <path class="arc-menu__track-path" d="${arcPath}"></path>
      <line class="arc-menu__connector" data-group="${activeGroupAttribute}"
            x1="${bulge}" y1="${height / 2}" x2="${width}" y2="${height / 2}"></line>`;
    this.#trackElement.setAttribute('xmlns', SVG_NAMESPACE);
  }

  #itemSpacingInPixels() {
    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const isCompact = window.matchMedia(COMPACT_LAYOUT_QUERY).matches;
    return (isCompact ? COMPACT_ITEM_SPACING_IN_REM : ITEM_SPACING_IN_REM) * rootFontSize;
  }

  #opacityFor(stepsFromActive) {
    return Math.max(MINIMUM_OPACITY, 1 - Math.abs(stepsFromActive) * OPACITY_LOSS_PER_STEP);
  }

  #isInsideMenu(point, geometry) {
    return point.y >= 0 && point.y <= geometry.height;
  }

  #handleClick(event) {
    const item = event.target.closest('.arc-menu__item');
    if (item) {
      this.#onGroupSelected(item.dataset.group);
    }
  }

  #allItems() {
    return [...this.#listElement.querySelectorAll('.arc-menu__item')];
  }
}
