/**
 * Conteúdo detalhado de cada comando, indexado pelo nome do comando.
 * No protótipo, só alguns comandos estão preenchidos para avaliar o layout.
 */
export const COMMAND_DETAILS = Object.freeze({
  'git commit --amend': {
    syntax: 'git commit --amend [-m "nova mensagem"] [--no-edit]',
    usageSituations: [
      {
        title: 'Errei a mensagem do último commit',
        explanation: 'Troca só a mensagem. Os arquivos do commit continuam os mesmos.',
        keywords: ['mensagem errada', 'corrigir mensagem', 'typo no commit'],
      },
      {
        title: 'Esqueci de incluir um arquivo no último commit',
        explanation: 'Adicione o arquivo ao stage e refaça o commit sem mudar a mensagem.',
        keywords: ['arquivo esquecido', 'faltou arquivo', 'incluir no commit'],
      },
      {
        title: 'Commitei um arquivo que não devia',
        explanation: 'Tire o arquivo do índice e refaça o commit sem ele.',
        keywords: ['arquivo errado', 'remover do commit', '.env commitado'],
      },
    ],
    examples: [
      {
        description: 'Corrigir apenas a mensagem do último commit:',
        code: 'git commit --amend -m "Corrige validação de CPF no cadastro"',
      },
      {
        description: 'Incluir um arquivo esquecido, mantendo a mensagem:',
        code: 'git add src/validators/cpf.js\ngit commit --amend --no-edit',
      },
      {
        description: 'Remover do commit um arquivo que entrou por engano (o arquivo continua no disco):',
        code: 'git rm --cached .env\ngit commit --amend --no-edit',
      },
    ],
    warning: {
      title: 'Se o commit já foi enviado com push',
      text: 'O amend cria um commit novo no lugar do antigo. Você vai precisar de git push --force-with-lease, e quem já baixou a versão antiga terá que se ajustar. Em branch compartilhada, prefira fazer um commit novo.',
    },
    relatedCommandNames: ['git reset --soft', 'git rebase -i HEAD~N', 'git push --force-with-lease', 'git reflog'],
  },

  'git reset --soft': {
    syntax: 'git reset --soft <commit>',
    usageSituations: [
      {
        title: 'Quero desfazer o último commit mas manter as mudanças',
        explanation: 'O commit some da branch e tudo o que estava nele volta para o stage, pronto para um novo commit.',
        keywords: ['desfazer commit', 'voltar commit', 'refazer commit'],
      },
      {
        title: 'Quero juntar vários commits pequenos em um só',
        explanation: 'Volte N commits e faça um único commit com tudo.',
        keywords: ['juntar commits', 'squash', 'limpar histórico'],
      },
    ],
    examples: [
      {
        description: 'Desfazer o último commit, mantendo as mudanças no stage:',
        code: 'git reset --soft HEAD~1',
      },
      {
        description: 'Juntar os últimos 3 commits em um:',
        code: 'git reset --soft HEAD~3\ngit commit -m "Implementa tela de login"',
      },
    ],
    warning: {
      title: 'Commits já enviados',
      text: 'Se os commits já estão no remoto, o próximo push vai ser recusado. Use git push --force-with-lease só em branches que são só suas.',
    },
    relatedCommandNames: ['git reset --mixed', 'git reset --hard', 'git commit --amend', 'git reflog'],
  },

  'git pull --rebase': {
    syntax: 'git pull --rebase [remoto] [branch]',
    usageSituations: [
      {
        title: 'O remoto tem commits que eu não tenho',
        explanation: 'Traz os commits do remoto e coloca os seus por cima, deixando o histórico em linha reta.',
        keywords: ['atualizar branch', 'remoto na frente', 'sincronizar'],
      },
      {
        title: 'Meu push foi recusado',
        explanation: 'A mensagem "rejected (fetch first)" indica que o remoto avançou. Faça pull --rebase e depois push.',
        keywords: ['push rejeitado', 'rejected', 'non-fast-forward'],
      },
    ],
    examples: [
      {
        description: 'Atualizar a branch atual antes de enviar:',
        code: 'git pull --rebase\ngit push',
      },
      {
        description: 'Se aparecer conflito durante o rebase:',
        code: '# resolva os arquivos marcados e então\ngit add <arquivo>\ngit rebase --continue\n\n# ou desista e volte ao estado anterior\ngit rebase --abort',
      },
    ],
    warning: {
      title: 'Mudanças não commitadas',
      text: 'O rebase exige a área de trabalho limpa. Faça commit ou git stash antes, ou use git pull --rebase --autostash.',
    },
    relatedCommandNames: ['git fetch', 'git pull', 'git rebase --continue', 'git rebase --abort', 'git stash'],
  },
});
