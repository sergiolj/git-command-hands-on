import { COMMAND_GROUPS } from './data/commandGroups.js';
import { COMMAND_DETAILS } from './data/commandDetails.js';
import { COMMON_SITUATIONS } from './data/commonSituations.js';
import { RISK_LEVELS } from './data/riskLevels.js';
import { findCommandByName } from './data/commandCatalog.js';
import { ArcMenu } from './components/ArcMenu.js';
import { GroupCommandList } from './components/GroupCommandList.js';
import { CommandDetailPanel } from './components/CommandDetailPanel.js';
import { RiskLegend } from './components/RiskLegend.js';
import { SituationFinder } from './components/SituationFinder.js';

/** Situação aberta ao carregar, para que o rascunho já mostre o fluxo completo. */
const INITIAL_SITUATION_ID = 'wrong-commit-message';

const arcMenu = new ArcMenu(
  {
    navElement: document.getElementById('arc-menu'),
    trackElement: document.getElementById('arc-menu-track'),
    listElement: document.getElementById('arc-menu-items'),
  },
  COMMAND_GROUPS,
  { onGroupSelected: selectGroup },
);

const groupCommandList = new GroupCommandList(
  {
    sectionElement: document.getElementById('group-command-list'),
    headerElement: document.getElementById('group-command-list-header'),
    commandsElement: document.getElementById('group-command-list-commands'),
  },
  { onCommandSelected: selectCommand },
);

const commandDetailPanel = new CommandDetailPanel(
  document.getElementById('command-detail'),
  { onRelatedCommandSelected: selectCommand },
);

const situationFinder = new SituationFinder(
  {
    formElement: document.getElementById('situation-search-form'),
    inputElement: document.getElementById('situation-search-input'),
    listElement: document.getElementById('situation-list'),
    activeSituationElement: document.getElementById('active-situation'),
  },
  COMMON_SITUATIONS,
  { onSituationSelected: selectSituation, onSituationCleared: clearSituation },
);

let relatedCommandNames = [];

function selectGroup(groupId) {
  const group = COMMAND_GROUPS.find((candidate) => candidate.id === groupId);
  arcMenu.setActiveGroup(group.id);
  groupCommandList.show(group, { relatedCommandNames });
  selectCommand(group.commands[0].name);
}

function selectCommand(commandName) {
  const match = findCommandByName(commandName);
  if (!match) return;

  arcMenu.setActiveGroup(match.group.id);
  groupCommandList.show(match.group, { selectedCommandName: commandName, relatedCommandNames });
  commandDetailPanel.show(
    { command: match.command, group: match.group, detail: COMMAND_DETAILS[commandName] },
    { reveal: false },
  );
}

function selectSituation(situation) {
  relatedCommandNames = situation.commandNames;
  situationFinder.showActiveSituation(situation);
  selectCommand(situation.commandNames[0]);
}

function clearSituation() {
  relatedCommandNames = [];
  situationFinder.clearActiveSituation();
  const selectedChip = document.querySelector('.command-chip[aria-pressed="true"]');
  if (selectedChip) selectCommand(selectedChip.dataset.commandName);
}

function startApplication() {
  new RiskLegend(document.getElementById('risk-legend'), RISK_LEVELS).render();
  situationFinder.render();
  arcMenu.render();

  const initialSituation = COMMON_SITUATIONS.find((situation) => situation.id === INITIAL_SITUATION_ID);
  selectSituation(initialSituation);
}

startApplication();
