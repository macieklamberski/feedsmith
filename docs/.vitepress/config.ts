import { join } from 'node:path'
import { vitepress } from 'ogier/adapters'
import { dark } from 'ogier/themes'
import { defineConfig } from 'vitepress'
import llmstxt from 'vitepress-plugin-llms'
import { docsMarkdown } from './shared/markdown.ts'

const indexMdRegex = /index\.md$/
const mdRegex = /\.md$/
const trailingSlashRegex = /\/$/

const hostname = 'https://feedsmith.dev'
const og = vitepress({
  site: {
    hostname,
    favicon: { file: join(import.meta.dirname, '../public/favicon.svg') },
  },
  card: {
    header: {
      text: 'feedsmith',
      icon: { file: join(import.meta.dirname, '../public/favicon.svg') },
    },
    footer: {
      text: 'macieklamberski/feedsmith',
      icon: { file: join(import.meta.dirname, 'github.svg') },
    },
  },
  style: { theme: { ...dark, accent: '#ff8c4d' }, background: { pattern: 'dots' } },
})

export default defineConfig({
  title: 'Feedsmith',
  titleTemplate: ':title',
  description:
    'Fast, all‑in‑one JavaScript feed parser and generator for RSS, Atom, RDF, and JSON Feed, with support for popular namespaces and OPML files.',
  lastUpdated: true,
  markdown: docsMarkdown,
  cleanUrls: true,
  sitemap: {
    hostname,
  },
  vite: {
    plugins: [
      llmstxt({
        excludeIndexPage: false,
        generateLLMsFullTxt: false,
        injectLLMHint: false,
        stripHTML: false,
      }),
    ],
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
    ['meta', { property: 'og:site_name', content: 'Feedsmith' }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Feedsmith',
        url: hostname,
      }),
    ],
    [
      'script',
      {
        defer: '',
        src: '/beat.js',
        'data-domain': 'feedsmith.dev',
        'data-api': '/beat.json',
      },
    ],
    [
      'script',
      {
        defer: '',
        src: 'https://cdn.highseat.com/script.js',
        'data-site': 'site_bw5g4skxcoz49m53zdibe',
      },
    ],
  ],
  themeConfig: {
    outline: {
      level: [2, 3],
    },
    nav: [
      { text: 'Quick Start', link: '/quick-start' },
      { text: 'Parsing', link: '/parsing' },
      { text: 'Generating', link: '/generating' },
      {
        text: 'v3.x',
        items: [
          { text: 'v3.x (Latest)', link: 'https://feedsmith.dev', target: '_self' },
          { text: 'v2.x', link: 'https://v2.feedsmith.dev', target: '_self' },
        ],
      },
    ],
    sidebar: [
      {
        text: 'Get Started',
        items: [
          { text: 'Introduction', link: '/' },
          { text: 'Quick Start', link: '/quick-start' },
          { text: 'Benchmarks', link: '/benchmarks' },
        ],
      },
      {
        text: 'Parsing',
        items: [
          { text: 'Overview', link: '/parsing' },
          { text: 'Namespaces', link: '/parsing/namespaces' },
          { text: 'Dates', link: '/parsing/dates' },
          { text: 'Detecting', link: '/parsing/detecting' },
          { text: 'Errors', link: '/parsing/errors' },
          { text: 'Examples', link: '/parsing/examples' },
        ],
      },
      {
        text: 'Generating',
        items: [
          { text: 'Overview', link: '/generating' },
          { text: 'Styling', link: '/generating/styling' },
          { text: 'Strict Mode', link: '/generating/strict-mode' },
          { text: 'Errors', link: '/generating/errors' },
          { text: 'Examples', link: '/generating/examples' },
        ],
      },
      {
        text: 'API Reference',
        items: [
          {
            text: 'Universal',
            link: '/reference',
          },
          {
            text: 'Feeds',
            collapsed: true,
            items: [
              { text: 'RSS', link: '/reference/feeds/rss' },
              { text: 'Atom', link: '/reference/feeds/atom' },
              { text: 'RDF', link: '/reference/feeds/rdf' },
              { text: 'JSON Feed', link: '/reference/feeds/json-feed' },
            ],
          },
          {
            text: 'Namespaces',
            collapsed: true,
            items: [
              { text: 'Atom', link: '/reference/namespaces/atom' },
              { text: 'Dublin Core', link: '/reference/namespaces/dc' },
              { text: 'Dublin Core Terms', link: '/reference/namespaces/dcterms' },
              { text: 'Syndication', link: '/reference/namespaces/sy' },
              { text: 'Content', link: '/reference/namespaces/content' },
              { text: 'Slash', link: '/reference/namespaces/slash' },
              { text: 'iTunes', link: '/reference/namespaces/itunes' },
              { text: 'Podcast Index', link: '/reference/namespaces/podcast' },
              { text: 'Podlove Simple Chapters', link: '/reference/namespaces/psc' },
              { text: 'Media RSS', link: '/reference/namespaces/media' },
              { text: 'Google Play Podcast', link: '/reference/namespaces/googleplay' },
              { text: 'Spotify', link: '/reference/namespaces/spotify' },
              { text: 'Acast', link: '/reference/namespaces/acast' },
              { text: 'RawVoice', link: '/reference/namespaces/rawvoice' },
              { text: 'FeedBurner', link: '/reference/namespaces/feedburner' },
              { text: 'FeedPress', link: '/reference/namespaces/feedpress' },
              { text: 'arXiv', link: '/reference/namespaces/arxiv' },
              { text: 'OpenSearch', link: '/reference/namespaces/opensearch' },
              { text: 'PRISM', link: '/reference/namespaces/prism' },
              { text: 'ccREL', link: '/reference/namespaces/cc' },
              { text: 'Creative Commons', link: '/reference/namespaces/creativecommons' },
              { text: 'Atom Threading', link: '/reference/namespaces/thr' },
              { text: 'Annotation', link: '/reference/namespaces/annotate' },
              { text: 'Atom Publishing Protocol', link: '/reference/namespaces/app' },
              { text: 'Atom Metadata Expiration', link: '/reference/namespaces/fa' },
              { text: 'Comment API', link: '/reference/namespaces/wfw' },
              { text: 'Administrative', link: '/reference/namespaces/admin' },
              { text: 'Pingback', link: '/reference/namespaces/pingback' },
              { text: 'Trackback', link: '/reference/namespaces/trackback' },
              { text: 'Source', link: '/reference/namespaces/source' },
              { text: 'blogChannel', link: '/reference/namespaces/blogchannel' },
              { text: 'YouTube', link: '/reference/namespaces/yt' },
              { text: 'W3C Basic Geo', link: '/reference/namespaces/geo' },
              { text: 'GeoRSS Simple', link: '/reference/namespaces/georss' },
              { text: 'RDF', link: '/reference/namespaces/rdf' },
              { text: 'XML', link: '/reference/namespaces/xml' },
            ],
          },
          {
            text: 'OPML',
            link: '/reference/opml',
          },
          {
            text: 'TypeScript',
            link: '/reference/typescript',
          },
        ],
      },
      {
        text: 'Migration',
        items: [
          { text: 'From 2.x to 3.x', link: '/migration/v2-to-v3' },
          { text: 'From 1.x to 2.x', link: '/migration/v1-to-v2' },
        ],
      },
    ],
    search: {
      provider: 'local',
    },
    lastUpdated: {
      formatOptions: { dateStyle: 'medium', forceLocale: true },
    },
    socialLinks: [
      {
        icon: 'npm',
        link: 'https://www.npmjs.com/package/feedsmith',
      },
      {
        icon: 'github',
        link: 'https://github.com/macieklamberski/feedsmith',
      },
      {
        icon: 'x',
        link: 'https://x.com/macieklamberski',
      },
    ],
  },
})
