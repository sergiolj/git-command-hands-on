import { escapeHtml } from '../utils/html.js';

/** Quanto o arco avança para dentro da tela, em fração da altura do menu. Menor = raio maior. */
const ARC_BULGE_TO_HEIGHT_RATIO = 0.09;
const ACTIVE_ITEM_EDGE_MARGIN_IN_PIXELS = 8;

/**
 * Menu de assuntos disposto sobre um arco de circunferência.
 * A corda do arco é a borda esquerda do menu (do canto superior ao inferior);
 * o assunto ativo fica no ponto mais à direita do arco, no meio da altura.
 * O menu é contínuo, como uma roda: os assuntos que saem por uma ponta
 * do arco voltam pela outra, então o arco nunca fica vazio.
 */
export class ArcMenu {
  #navElement;
  #trackElement;
  #listElement;
  #groups;
  #activeGroupId;
  #onGroupSelected;
  #previousStepsByGroupId = new Map();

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
            ${escapeHtml(group.title)}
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
    const sizes = this.#readItemSizes();
    const geometry = this.#measureArc(sizes);
    this.#drawTrack(geometry, sizes);

    const activeIndex = this.#groups.findIndex((group) => group.id === this.#activeGroupId);
    const spacingScale = this.#spacingScaleToFillArc(geometry, sizes);

    for (const [index, item] of this.#allItems().entries()) {
      const stepsFromActive = this.#wrappedStepsFromActive(index, activeIndex);
      const distance = this.#distanceAlongArc(stepsFromActive, sizes) * spacingScale;
      const point = this.#pointOnArc(geometry, distance / geometry.radius);
      const isActive = stepsFromActive === 0;

      item.classList.toggle('arc-menu__item--wrapping', this.#isWrappingAround(item.dataset.group, stepsFromActive));

      item.style.setProperty('--item-x', `${point.x}px`);
      item.style.setProperty('--item-y', `${point.y}px`);
      item.classList.toggle('arc-menu__item--active', isActive);
      item.setAttribute('aria-current', String(isActive));
      item.tabIndex = this.#isInsideMenu(point, geometry) ? 0 : -1;
    }
  }

  /**
   * Passos entre um assunto e o ativo, dando a volta na roda:
   * metade dos assuntos fica acima do ativo e a outra metade abaixo.
   */
  #wrappedStepsFromActive(index, activeIndex) {
    const groupCount = this.#groups.length;
    const forwardSteps = (((index - activeIndex) % groupCount) + groupCount) % groupCount;
    return forwardSteps > groupCount / 2 ? forwardSteps - groupCount : forwardSteps;
  }

  /** Um assunto que passou de uma ponta para a outra muda de lugar sem animação. */
  #isWrappingAround(groupId, stepsFromActive) {
    const previousSteps = this.#previousStepsByGroupId.get(groupId);
    this.#previousStepsByGroupId.set(groupId, stepsFromActive);
    return previousSteps !== undefined && Math.abs(stepsFromActive - previousSteps) > this.#groups.length / 2;
  }

  /**
   * Em telas muito altas, os assuntos não bastariam para cobrir o arco visível.
   * Nesse caso o espaçamento aumenta até o último assunto de cada lado sair da tela.
   */
  #spacingScaleToFillArc(geometry, sizes) {
    const visibleHalfArcLength = geometry.radius * Math.asin(Math.min(1, geometry.centerY / geometry.radius));
    const stepsOnShorterSide = Math.ceil(this.#groups.length / 2) - 1;
    const distanceToLastItem = this.#distanceAlongArc(stepsOnShorterSide, sizes);
    const distanceNeeded = visibleHalfArcLength + sizes.itemHeight / 2;
    return Math.max(1, distanceNeeded / distanceToLastItem);
  }

  /** Tamanhos definidos no CSS (variáveis em rem), convertidos para pixels. */
  #readItemSizes() {
    const styles = getComputedStyle(this.#navElement);
    const rootFontSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const remToPixels = (variableName) => parseFloat(styles.getPropertyValue(variableName)) * rootFontSize;
    const activeScale = parseFloat(styles.getPropertyValue('--arc-active-item-scale'));
    return {
      itemWidth: remToPixels('--arc-item-width'),
      itemHeight: remToPixels('--arc-item-height'),
      activeItemWidth: remToPixels('--arc-item-width') * activeScale,
      activeItemHeight: remToPixels('--arc-item-height') * activeScale,
      gap: remToPixels('--arc-item-gap'),
    };
  }

  #measureArc({ activeItemWidth }) {
    const width = this.#navElement.clientWidth;
    const height = this.#navElement.clientHeight;
    const activeHalfWidth = activeItemWidth / 2;
    const smallestBulge = activeHalfWidth + ACTIVE_ITEM_EDGE_MARGIN_IN_PIXELS;
    const largestBulge = width - activeHalfWidth - ACTIVE_ITEM_EDGE_MARGIN_IN_PIXELS;
    const bulge = Math.min(largestBulge, Math.max(smallestBulge, height * ARC_BULGE_TO_HEIGHT_RATIO));
    const halfChord = height / 2;
    const radius = (bulge ** 2 + halfChord ** 2) / (2 * bulge);
    return { width, height, bulge, radius, centerX: bulge - radius, centerY: halfChord };
  }

  /** Distância, medida sobre o arco, entre o centro do assunto ativo e o de outro assunto. */
  #distanceAlongArc(stepsFromActive, { itemHeight, activeItemHeight, gap }) {
    if (stepsFromActive === 0) return 0;
    const stepCount = Math.abs(stepsFromActive);
    const firstStep = activeItemHeight / 2 + gap + itemHeight / 2;
    const distance = firstStep + (stepCount - 1) * (itemHeight + gap);
    return Math.sign(stepsFromActive) * distance;
  }

  #pointOnArc(geometry, angle) {
    return {
      x: geometry.centerX + geometry.radius * Math.cos(angle),
      y: geometry.centerY + geometry.radius * Math.sin(angle),
    };
  }

  #drawTrack(geometry, { activeItemWidth }) {
    const { width, height, radius, bulge } = geometry;
    const arcPath = `M 0 0 A ${radius} ${radius} 0 0 1 0 ${height}`;
    const connectorStart = bulge + activeItemWidth / 2;

    this.#trackElement.setAttribute('viewBox', `0 0 ${width} ${height}`);
    this.#trackElement.innerHTML = `
      <path class="arc-menu__track-path" d="${arcPath}"></path>
      <line class="arc-menu__connector" data-group="${escapeHtml(this.#activeGroupId)}"
            x1="${connectorStart}" y1="${height / 2}" x2="${width}" y2="${height / 2}"></line>`;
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
