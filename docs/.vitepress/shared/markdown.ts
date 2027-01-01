import type { MarkdownOptions } from 'vitepress'

// A wide table scrolls inside a box, so a narrower one can still fill the column.
const wrapTables: MarkdownOptions['config'] = (md) => {
  const { rules } = md.renderer
  const { table_open: open } = rules

  rules.table_open = (tokens, index, options, env, self) => {
    return `<div class="table-scroll">${open?.(tokens, index, options, env, self)}`
  }

  rules.table_close = (tokens, index, options, _env, self) => {
    return `${self.renderToken(tokens, index, options)}</div>`
  }
}

export const docsMarkdown: MarkdownOptions = {
  config: wrapTables,
}
