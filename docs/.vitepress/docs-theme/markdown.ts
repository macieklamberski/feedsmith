import type { MarkdownOptions } from 'vitepress'

// One theme for both modes: each token color is a CSS variable from `colors.css`.
const theme: MarkdownOptions['theme'] = {
  name: 'docs-theme',
  type: 'dark',
  fg: 'var(--code-text)',
  bg: 'var(--code-block-bg)',
  settings: [
    {
      scope: ['comment', 'punctuation', 'meta.brace', 'keyword.operator'],
      settings: { foreground: 'var(--code-muted)' },
    },
    {
      scope: [
        'entity.name.tag',
        'keyword',
        'storage',
        'variable.language',
        'constant.language',
        'keyword.operator.new',
        'keyword.operator.expression',
      ],
      settings: { foreground: 'var(--code-keyword)' },
    },
    {
      scope: [
        'string',
        'punctuation.definition.string',
        'constant.numeric',
        'constant.character',
        'constant.other',
      ],
      settings: { foreground: 'var(--code-string)' },
    },
  ],
}

// A wide table scrolls inside a box, so a narrower one can still fill the column.
const wrapTables: MarkdownOptions['config'] = (md) => {
  const { rules } = md.renderer
  const { table_open: open, table_close: close } = rules

  rules.table_open = (tokens, index, options, env, self) => {
    const tag = open?.(tokens, index, options, env, self)

    return `<div class="table-scroll">${tag ?? self.renderToken(tokens, index, options)}`
  }

  rules.table_close = (tokens, index, options, env, self) => {
    const tag = close?.(tokens, index, options, env, self)

    return `${tag ?? self.renderToken(tokens, index, options)}</div>`
  }
}

export const docsMarkdown: MarkdownOptions = {
  theme,
  config: wrapTables,
}
