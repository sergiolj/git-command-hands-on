/**
 * Problemas frequentes e os comandos que resolvem cada um.
 * O primeiro comando de `commandNames` é o mais indicado e abre no painel de detalhes.
 */
export const COMMON_SITUATIONS = Object.freeze([
  {
    id: 'wrong-commit-message',
    question: 'Errei a mensagem do último commit',
    keywords: ['mensagem', 'errada', 'corrigir', 'typo'],
    commandNames: ['git commit --amend', 'git rebase -i HEAD~N'],
  },
  {
    id: 'wrong-file-committed',
    question: 'Commitei um arquivo que não devia',
    keywords: ['arquivo errado', 'remover do commit', '.env'],
    commandNames: ['git commit --amend', 'git reset --soft', 'git restore --staged'],
  },
  {
    id: 'remote-ahead',
    question: 'O remoto tem mudanças que eu não tenho',
    keywords: ['atualizar', 'sincronizar', 'remoto na frente'],
    commandNames: ['git pull --rebase', 'git fetch', 'git pull', 'git branch -vv'],
  },
  {
    id: 'push-rejected',
    question: 'Meu push foi recusado',
    keywords: ['rejected', 'non-fast-forward', 'push rejeitado'],
    commandNames: ['git pull --rebase', 'git push --force-with-lease'],
  },
  {
    id: 'undo-last-commit',
    question: 'Quero desfazer o último commit',
    keywords: ['desfazer', 'voltar', 'cancelar commit'],
    commandNames: ['git reset --soft', 'git reset --mixed', 'git revert <commit>'],
  },
  {
    id: 'lost-work',
    question: 'Apaguei uma branch ou commit sem querer',
    keywords: ['perdi', 'recuperar', 'apaguei'],
    commandNames: ['git reflog', 'git branch <name>', 'git fsck'],
  },
  {
    id: 'switch-with-unfinished-work',
    question: 'Preciso trocar de branch com trabalho pela metade',
    keywords: ['guardar', 'pausar', 'trocar de branch'],
    commandNames: ['git stash', 'git stash pop', 'git switch <branch>', 'git worktree'],
  },
  {
    id: 'abort-conflict',
    question: 'Deu conflito e quero voltar atrás',
    keywords: ['conflito', 'cancelar merge', 'abortar'],
    commandNames: ['git merge --abort', 'git rebase --abort', 'git mergetool'],
  },
]);
