import { join } from 'node:path'
import { vitepress } from 'ogier/adapters'
import { dark } from 'ogier/themes'
import { type DefaultTheme, defineConfig } from 'vitepress'
import { docsMarkdown } from './markdown.ts'

export type DocsSite = {
  name: string
  description: string
  hostname: string
  repository: string // `<owner>/<name>`, where the name is also the npm package
  accent: { light: string; dark: string }
  analytics: Record<string, string> // Attributes of the script tag
  cardBackground?: string // Path of an SVG behind the share images, dots when left out
  nav?: Array<DefaultTheme.NavItem>
  sidebar: Array<DefaultTheme.SidebarItem>
}

const indexMdRegex = /index\.md$/
const mdRegex = /\.md$/
const trailingSlashRegex = /\/$/

export const addBadge = (text: string, badge: string): string => {
  return `${text} <span class="VPBadge info">${badge}</span>`
}

export const defineDocs = (site: DocsSite): ReturnType<typeof defineConfig> => {
  const {
    name,
    description,
    hostname,
    repository,
    accent,
    analytics,
    cardBackground,
    nav,
    sidebar,
  } = site
  const packageName = repository.slice(repository.indexOf('/') + 1)
  const favicon = { file: join(import.meta.dirname, '../../public/favicon.svg') }
  const github = { file: join(import.meta.dirname, 'github.svg') }
  const og = vitepress({
    site: { hostname, favicon },
    card: {
      header: { text: packageName, icon: favicon },
      footer: { text: repository, icon: github },
    },
    style: {
      theme: { ...dark, accent: accent.dark },
      background: cardBackground ? { image: { file: cardBackground } } : { pattern: 'dots' },
    },
  })

  return defineConfig({
    title: name,
    titleTemplate: ':title',
    description,
    lastUpdated: true,
    markdown: docsMarkdown,
    cleanUrls: true,
    sitemap: {
      hostname,
    },
    buildEnd: og.buildEnd,
    transformHead: (context) => {
      const canonicalUrl = `${hostname}/${context.pageData.relativePath}`
        .replace(indexMdRegex, '')
        .replace(mdRegex, '')
        .replace(trailingSlashRegex, '')

      return [['link', { rel: 'canonical', href: canonicalUrl }], ...og.transformHead(context)]
    },
    head: [
      ['link', { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }],
      ['style', {}, `:root{--accent:${accent.light}}.dark{--accent:${accent.dark}}`],
      ['meta', { property: 'og:site_name', content: name }],
      [
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name,
          url: hostname,
        }),
      ],
      ['script', { defer: '', ...analytics }],
    ],
    themeConfig: {
      outline: {
        level: [2, 3],
      },
      nav,
      sidebar,
      search: {
        provider: 'local',
      },
      lastUpdated: {
        formatOptions: { dateStyle: 'medium', forceLocale: true },
      },
      socialLinks: [
        { icon: 'npm', link: `https://www.npmjs.com/package/${packageName}` },
        { icon: 'github', link: `https://github.com/${repository}` },
        { icon: 'x', link: 'https://x.com/macieklamberski' },
      ],
    },
  })
}
