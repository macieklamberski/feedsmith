import { describe, expect, it } from 'bun:test'
import { MalformedError, ParseError } from '../../common/errors.js'
import locales from '../../locales.json' with { type: 'json' }
import { parse } from './index.js'

describe('parse', () => {
  const references = ['category', 'directory', 'places', 'script', 'countries', 'subscriptions']

  it.each(references)('should correctly parse %s OPML to JSON', async (reference) => {
    const path = `${import.meta.dir}/../references/${reference}`
    const value = await Bun.file(`${path}.opml`).text()
    const expected = await Bun.file(`${path}.json`).json()

    expect(parse(value)).toEqual(expected)
  })

  it('should handle OPML with one outline', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <OPML version="2.0">
        <HEAD>
          <title>Mixed Case Example</title>
        </HEAD>
        <Body>
          <outline TEXT="Item 1" Type="link" />
        </Body>
      </OPML>
    `
    const expected = {
      head: {
        title: 'Mixed Case Example',
      },
      body: {
        outlines: [{ text: 'Item 1', type: 'link' }],
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should handle case-insensitive XML tags and attributes', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <OPML version="2.0">
        <HEAD>
          <title>Mixed Case Example</title>
        </HEAD>
        <Body>
          <outline TEXT="Item 1" Type="link" />
          <OUTLINE text="Item 2" URL="https://example.com">
            <OutLIne tExT="Subitem 1" />
          </OUTLINE>
        </Body>
      </OPML>
    `
    const expected = {
      head: {
        title: 'Mixed Case Example',
      },
      body: {
        outlines: [
          { text: 'Item 1', type: 'link' },
          {
            text: 'Item 2',
            url: 'https://example.com',
            outlines: [{ text: 'Subitem 1' }],
          },
        ],
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should handle alternating case outlines', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <opml version="2.0">
        <head>
          <title>Test Feed</title>
        </head>
        <body>
          <outline text="First" />
          <OUTLINE text="Second" />
          <outline text="Third" />
        </body>
      </opml>
    `
    const expected = {
      head: {
        title: 'Test Feed',
      },
      body: {
        outlines: [{ text: 'First' }, { text: 'Second' }, { text: 'Third' }],
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse a document behind a stray tag before the XML declaration', () => {
    const value =
      '<br><?xml version="1.0"?><opml version="2.0"><body><outline text="First"/></body></opml>'
    const expected = { body: { outlines: [{ text: 'First' }] } }

    expect(parse(value)).toEqual(expected)
  })

  describe('error types', () => {
    it('should throw ParseError for empty string input', () => {
      const throwing = () => parse('')

      expect(throwing).toThrow(ParseError)
      expect(throwing).toThrow(locales.errors.invalidOpmlFormat)
    })

    it('should throw MalformedError for invalid XML', () => {
      const value = `
        <?xml version="1.0"?>
        <opml version="2.0">
          <head>
            <title>Test</title
          </head>
        </opml>
      `
      const throwing = () => parse(value)

      expect(throwing).toThrow(MalformedError)
      expect(throwing).toThrow(locales.errors.invalidOpmlFormat)
    })

    it('should throw ParseError for valid XML with invalid structure', () => {
      const value = '<opml version="2.0"></opml>'
      const throwing = () => parse(value)

      expect(throwing).toThrow(ParseError)
      expect(throwing).toThrow(locales.errors.invalidOpmlFormat)
    })
  })

  describe('custom attributes', () => {
    it('should parse OPML with custom attributes when specified in options', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <opml version="2.0">
          <head>
            <title>Test OPML</title>
          </head>
          <body>
            <outline text="Feed 1" type="rss" xmlUrl="https://example.com/feed1.xml" customRating="5" customTags="tech,news" />
            <outline text="Feed 2" type="rss" xmlUrl="https://example.com/feed2.xml" customRating="3" customTags="blog" />
          </body>
        </opml>
      `
      const options = {
        extraOutlineAttributes: ['customRating', 'customTags'],
      }
      const expected = {
        head: {
          title: 'Test OPML',
        },
        body: {
          outlines: [
            {
              text: 'Feed 1',
              type: 'rss',
              xmlUrl: 'https://example.com/feed1.xml',
              customRating: '5',
              customTags: 'tech,news',
            },
            {
              text: 'Feed 2',
              type: 'rss',
              xmlUrl: 'https://example.com/feed2.xml',
              customRating: '3',
              customTags: 'blog',
            },
          ],
        },
      }

      expect(parse(value, options)).toEqual(expected)
    })

    it('should not include custom attributes when not specified in options', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <opml version="2.0">
          <body>
            <outline text="Feed" type="rss" xmlUrl="https://example.com/feed.xml" customRating="5" customTags="tech" />
          </body>
        </opml>
      `
      const expected = {
        body: {
          outlines: [
            {
              text: 'Feed',
              type: 'rss',
              xmlUrl: 'https://example.com/feed.xml',
            },
          ],
        },
      }

      expect(parse(value)).toEqual(expected)
    })
  })

  describe('with maxItems option', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <opml version="2.0">
        <head>
          <title>Test OPML</title>
        </head>
        <body>
          <outline text="Outline 1" type="rss" />
          <outline text="Outline 2" type="rss" />
          <outline text="Outline 3" type="rss" />
        </body>
      </opml>
    `

    it('should limit outlines to specified number', () => {
      const expected = {
        head: {
          title: 'Test OPML',
        },
        body: {
          outlines: [
            {
              text: 'Outline 1',
              type: 'rss',
            },
            {
              text: 'Outline 2',
              type: 'rss',
            },
          ],
        },
      }

      expect(parse(value, { maxItems: 2 })).toEqual(expected)
    })

    it('should skip all outlines when maxItems is 0', () => {
      const expected = {
        head: {
          title: 'Test OPML',
        },
      }

      expect(parse(value, { maxItems: 0 })).toEqual(expected)
    })

    it('should return all outlines when maxItems is undefined', () => {
      const expected = {
        head: {
          title: 'Test OPML',
        },
        body: {
          outlines: [
            {
              text: 'Outline 1',
              type: 'rss',
            },
            {
              text: 'Outline 2',
              type: 'rss',
            },
            {
              text: 'Outline 3',
              type: 'rss',
            },
          ],
        },
      }

      expect(parse(value, { maxItems: undefined })).toEqual(expected)
    })
  })

  describe('parseDateFn', () => {
    it('should apply custom parseDateFn to head and outline dates', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <opml version="2.0">
          <head>
            <dateCreated>Wed, 15 Mar 2023 12:00:00 GMT</dateCreated>
          </head>
          <body>
            <outline text="Feed" created="Fri, 17 Mar 2023 12:00:00 GMT" />
          </body>
        </opml>
      `
      const expected = {
        head: {
          dateCreated: new Date('Wed, 15 Mar 2023 12:00:00 GMT'),
        },
        body: {
          outlines: [
            {
              text: 'Feed',
              created: new Date('Fri, 17 Mar 2023 12:00:00 GMT'),
            },
          ],
        },
      }

      expect(parse(value, { parseDateFn: (raw) => new Date(raw) })).toEqual(expected)
    })
  })

  it.todo('should parse OPML with version 1.0 or missing version attribute', () => {
    // The parser currently ignores the version attribute entirely.
    // Pin the behavior for OPML 1.0 documents and for documents without a version attribute.
  })
})
