import { describe, expect, it } from 'bun:test'
import { parse as parseAtomFeed } from '../feeds/atom/parse/index.js'
import { parse as parseRdfFeed } from '../feeds/rdf/parse/index.js'
import { parse as parseRssFeed } from '../feeds/rss/parse/index.js'

const namespaces =
  'xmlns:content="http://www.itunes.com/dtds/podcast-1.0.dtd" ' +
  'xmlns:rdf="http://purl.org/dc/elements/1.1/" ' +
  'xmlns:admin="http://webns.net/mvcb/"'

const body =
  '<content:encoded><![CDATA[<p>Full content</p>]]></content:encoded>' +
  '<content:duration>1:23</content:duration>' +
  '<rdf:creator>Jane Doe</rdf:creator>'

describe('misbound namespace prefixes', () => {
  it('should recover content and RDF resources in RSS', () => {
    const feed = parseRssFeed(
      '<rss version="2.0" ' +
        namespaces +
        '><channel><title>Feed</title>' +
        '<admin:generatorAgent rdf:resource="https://example.com/generator"/>' +
        '<item><title>Item</title>' +
        body +
        '</item></channel></rss>',
    )

    expect(feed.admin?.generatorAgent).toBe('https://example.com/generator')
    const item = feed.items?.[0]
    const itemContent = item?.content
    expect(itemContent?.encoded).toBe('<p>Full content</p>')
    expect(item).toMatchObject({ itunes: { duration: 83 }, dc: { creators: ['Jane Doe'] } })
  })

  it('should recover content when the element declares its own namespace', () => {
    const feed = parseRssFeed(
      '<rss version="2.0"><channel><item><title>Item</title>' +
        '<content:encoded xmlns:content="http://search.yahoo.com/mrss/">Body</content:encoded>' +
        '</item></channel></rss>',
    )

    const item = feed.items?.[0]
    const itemContent = item?.content
    expect(itemContent?.encoded).toBe('Body')
  })

  it('should recover RDF resources in Atom', () => {
    const feed = parseAtomFeed(
      '<feed xmlns="http://www.w3.org/2005/Atom" ' +
        namespaces +
        '><title>Feed</title>' +
        '<admin:generatorAgent rdf:resource="https://example.com/generator"/>' +
        '<entry><title>Entry</title>' +
        body +
        '</entry></feed>',
    )

    expect(feed).toMatchObject({
      entries: [{ itunes: { duration: 83 }, dc: { creators: ['Jane Doe'] } }],
    })
    expect(feed.admin?.generatorAgent).toBe('https://example.com/generator')
  })

  it('should recover content and RDF resources in RDF', () => {
    const feed = parseRdfFeed(
      '<r:RDF xmlns:r="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" ' +
        namespaces +
        '><channel r:about="https://example.com/"><title>Feed</title>' +
        '<admin:generatorAgent rdf:resource="https://example.com/generator"/></channel>' +
        '<item r:about="https://example.com/item"><title>Item</title>' +
        body +
        '</item></r:RDF>',
    )

    expect(feed.admin?.generatorAgent).toBe('https://example.com/generator')
    const item = feed.items?.[0]
    const itemContent = item?.content
    expect(itemContent?.encoded).toBe('<p>Full content</p>')
  })

  it('should keep normalizing valid feeds that use custom prefixes', () => {
    const feed = parseRssFeed(
      '<rss version="2.0" xmlns:c="http://purl.org/rss/1.0/modules/content/" ' +
        'xmlns:r="http://www.w3.org/1999/02/22-rdf-syntax-ns#" ' +
        'xmlns:admin="http://webns.net/mvcb/">' +
        '<channel><admin:generatorAgent r:resource="https://example.com/generator"/>' +
        '<item><title>Item</title><c:encoded>Body</c:encoded></item></channel></rss>',
    )

    expect(feed.admin?.generatorAgent).toBe('https://example.com/generator')
    const item = feed.items?.[0]
    const itemContent = item?.content
    expect(itemContent?.encoded).toBe('Body')
  })

  it('should not recover other prefixes bound to the wrong namespace', () => {
    const feed = parseRssFeed(
      '<rss version="2.0" xmlns:c="http://www.itunes.com/dtds/podcast-1.0.dtd" ' +
        'xmlns:r="http://purl.org/dc/elements/1.1/" xmlns:admin="http://webns.net/mvcb/">' +
        '<channel><admin:generatorAgent r:resource="https://example.com/generator"/>' +
        '<item><title>Item</title><c:encoded>Body</c:encoded></item></channel></rss>',
    )

    expect(feed.admin).toBeUndefined()
    const item = feed.items?.[0]
    expect(item?.content).toBeUndefined()
  })
})
