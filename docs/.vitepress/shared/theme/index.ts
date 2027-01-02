import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme-without-fonts'
import { h } from 'vue'
import './colors.css'
import './layout.css'
import './article.css'
import './search.css'
import './hover.css'
import './motion.css'

export const docsTheme: Theme = {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      'nav-bar-title-before': () => h('img', { class: 'nav-logo', src: '/favicon.svg', alt: '' }),
    })
  },
  enhanceApp: ({ router }) => {
    if (import.meta.env.SSR) {
      return
    }

    const { style } = document.documentElement

    // Links within a page scroll smoothly, and a new page starts at its top at once.
    router.onBeforePageLoad = () => {
      style.scrollBehavior = 'auto'
    }

    // VitePress scrolls to a heading one frame after the page changes.
    router.onAfterRouteChange = () => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => style.removeProperty('scroll-behavior')),
      )
    }
  },
}
