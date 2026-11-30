import { COMMAND_GROUPS } from './commandGroups.js';

/**
 * Consultas sobre o catálogo de comandos.
 * Mantém o resto da aplicação sem saber como os dados estão organizados.
 */
export function findCommandByName(commandName) {
  for (const group of COMMAND_GROUPS) {
    const command = group.commands.find((candidate) => candidate.name === commandName);
    if (command) {
      return { command, group };
    }
  }
  return null;
}

export function countAllCommands() {
  return COMMAND_GROUPS.reduce((total, group) => total + group.commands.length, 0);
}

export function countGroups() {
  return COMMAND_GROUPS.length;
}
