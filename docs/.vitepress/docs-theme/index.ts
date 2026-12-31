import DefaultTheme from 'vitepress/theme-without-fonts'
import { h } from 'vue'
import './colors.css'
import './layout.css'
import './article.css'
import './search.css'
import './hover.css'

export const docsTheme = {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h('img', { class: 'nav-logo', src: '/favicon.svg', alt: '' }),
    })
  },
}
