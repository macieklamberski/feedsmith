import { describe, expect, it } from 'bun:test'
import { namespaceUris } from '../../../common/config.js'
import { DetectError, MalformedError, ParseError } from '../../../common/errors.js'
import locales from '../../../locales.json' with { type: 'json' }
import { parse } from './index.js'

describe('parse', () => {
  const versions = [
    { key: '09', label: '0.9' },
    { key: '10', label: '1.0' },
    { key: 'ns', label: 'with namespaces' },
  ]

  it.each(versions)('should correctly parse RDF $label', async ({ key }) => {
    const reference = `${import.meta.dir}/../references/rdf-${key}`
    const value = await Bun.file(`${reference}.xml`).text()
    const expected = await Bun.file(`${reference}.json`).json()

    expect(parse(value)).toEqual(expected)
  })

  it('should correctly parse RDF with mixed case tags', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8" ?>
      <?xml version="1.0"?>
      <RDF:rdf
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://channel.netscape.com/rdf/simple/0.9/"
      >
        <CHANNEL>
          <title>Example Dot Org</title>
          <LINK>http://example.org</LINK>
          <description>the Example Organization web site</description>
        </CHANNEL>
        <ItEM RDF:aBOUT="http://example.org/item1">
          <TITle>New Status Updates</TITle>
          <link>http://example.org/status/</link>
        </ItEM>
      </RDF:rdf>
    `
    const expected = {
      title: 'Example Dot Org',
      link: 'http://example.org',
      description: 'the Example Organization web site',
      items: [
        {
          title: 'New Status Updates',
          link: 'http://example.org/status/',
          rdf: { about: 'http://example.org/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should keep items whose URI contains entities when using the ToC', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
        <channel rdf:about="http://example.com">
          <title>Test Feed</title>
          <items>
            <rdf:Seq>
              <rdf:li rdf:resource="http://example.com/item1"/>
              <rdf:li rdf:resource="http://example.com/item2?a=1&amp;b=2"/>
            </rdf:Seq>
          </items>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item 1</title>
        </item>
        <item rdf:about="http://example.com/item2?a=1&amp;b=2">
          <title>Item 2</title>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Test Feed',
      rdf: { about: 'http://example.com' },
      items: [
        { title: 'Item 1', rdf: { about: 'http://example.com/item1' } },
        { title: 'Item 2', rdf: { about: 'http://example.com/item2?a=1&b=2' } },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should throw error for invalid input', () => {
    const throwing = () => parse('not a feed')

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle null input', () => {
    const throwing = () => parse(null)

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle undefined input', () => {
    const throwing = () => parse(undefined)

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle array input', () => {
    const throwing = () => parse([])

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle empty object input', () => {
    const throwing = () => parse({})

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle empty string input', () => {
    const throwing = () => parse('')

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle whitespace-only string input', () => {
    const throwing = () => parse('   \n  ')

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should handle number input', () => {
    const throwing = () => parse(123)

    expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
  })

  it('should parse cb:custom on the channel', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cb="http://www.bis.org/rss-cb/1.0/"
      >
        <channel>
          <title>Example Bank</title>
          <link>https://example.com</link>
          <description>News</description>
          <cb:custom><contact>Paul Roberts</contact></cb:custom>
        </channel>
      </rdf:RDF>
    `
    const expected = {
      title: 'Example Bank',
      link: 'https://example.com',
      description: 'News',
      cb: { custom: '<contact>Paul Roberts</contact>' },
    }

    expect(parse(value)).toEqual(expected)
  })

  describe('error types', () => {
    it('should throw DetectError for non-feed input', () => {
      const throwing = () => parse('not a feed')

      expect(throwing).toThrowError(DetectError)
      expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
    })

    it('should throw MalformedError for malformed XML', () => {
      const value = `
        <?xml version="1.0"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/">
          <channel>
            <title>Test</title
          </channel>
        </rdf:RDF>
      `
      const throwing = () => parse(value)

      expect(throwing).toThrowError(MalformedError)
      expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
    })

    it('should throw ParseError for valid XML with invalid structure', () => {
      const value = `
        <?xml version="1.0"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/">
        </rdf:RDF>
      `
      const throwing = () => parse(value)

      expect(throwing).toThrowError(ParseError)
      expect(throwing).toThrowError(locales.errors.invalidFeedFormat)
    })
  })

  it('should handle non-standard atom namespace prefix', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:a10="http://www.w3.org/2005/Atom"
      >
        <channel rdf:about="http://example.com">
          <title>Test Feed</title>
          <link>http://example.com</link>
          <description>Test feed description</description>
          <a10:link href="https://example.com/feed" rel="self" />
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Test Item</title>
          <link>http://example.com/item1</link>
          <description>Test item description</description>
          <a10:link href="https://example.com/item1" rel="alternate" />
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Test Feed',
      link: 'http://example.com',
      description: 'Test feed description',
      atom: {
        links: [{ href: 'https://example.com/feed', rel: 'self' }],
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Test Item',
          link: 'http://example.com/item1',
          description: 'Test item description',
          atom: {
            links: [{ href: 'https://example.com/item1', rel: 'alternate' }],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse atom xhtml content in an RDF item with the div wrapper stripped', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:atom="http://www.w3.org/2005/Atom"
      >
        <channel rdf:about="https://example.com">
          <title>Test</title>
          <link>https://example.com</link>
        </channel>
        <item rdf:about="https://example.com/item1">
          <title>Item</title>
          <atom:content type="xhtml"><div xmlns="http://www.w3.org/1999/xhtml"><p>a &lt; b</p></div></atom:content>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Test',
      link: 'https://example.com',
      rdf: { about: 'https://example.com' },
      items: [
        {
          title: 'Item',
          atom: {
            content: {
              value: '<p>a &lt; b</p>',
              type: 'xhtml',
            },
          },
          rdf: { about: 'https://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  describe('namespace normalization integration', () => {
    it('should handle RDF 1.0 feeds with no additional namespaces', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
          <channel rdf:about="http://example.com">
            <title>Simple Feed</title>
            <link>http://example.com</link>
            <description>Simple Description</description>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Simple Item</title>
            <link>http://example.com/item1</link>
            <description>Simple Item Description</description>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'Simple Feed',
        link: 'http://example.com',
        description: 'Simple Description',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Simple Item',
            link: 'http://example.com/item1',
            description: 'Simple Item Description',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle rdf root element without namespace prefix nor definition', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf>
          <channel>
            <title>RDF Feed</title>
            <link>http://example.com</link>
            <description>RDF Feed Description</description>
          </channel>
          <item about="http://example.com/item1">
            <title>Item Title</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
          </item>
        </rdf>
      `
      const expected = {
        title: 'RDF Feed',
        link: 'http://example.com',
        description: 'RDF Feed Description',
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle RDF 0.9 with non-prefixed root element', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf xmlns="http://channel.netscape.com/rdf/simple/0.9/">
          <channel>
            <title>RDF 0.9 Feed</title>
            <link>http://example.com</link>
            <description>RDF 0.9 Feed Description</description>
          </channel>
          <item about="http://example.com/item1">
            <title>Item Title</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
          </item>
        </rdf>
      `
      const expected = {
        title: 'RDF 0.9 Feed',
        link: 'http://example.com',
        description: 'RDF 0.9 Feed Description',
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle RDF 0.9 with default namespace', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://channel.netscape.com/rdf/simple/0.9/">
          <channel>
            <title>RDF 0.9 Feed</title>
            <link>http://example.com</link>
            <description>RDF 0.9 Description</description>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>RDF 0.9 Item</title>
            <link>http://example.com/item1</link>
            <description>RDF 0.9 Item Description</description>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF 0.9 Feed',
        link: 'http://example.com',
        description: 'RDF 0.9 Description',
        items: [
          {
            title: 'RDF 0.9 Item',
            link: 'http://example.com/item1',
            description: 'RDF 0.9 Item Description',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should normalize custom prefixes to standard prefixes in RDF 1.0', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:custom="http://purl.org/dc/elements/1.1/">
          <channel rdf:about="http://example.com">
            <title>RDF 1.0 Feed</title>
            <link>http://example.com</link>
            <description>RDF 1.0 Feed Description</description>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Item Title</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
            <custom:creator>John Doe</custom:creator>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF 1.0 Feed',
        link: 'http://example.com',
        description: 'RDF 1.0 Feed Description',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            dc: {
              creators: ['John Doe'],
            },
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle namespace declarations in nested elements in RDF 0.9', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://channel.netscape.com/rdf/simple/0.9/">
          <channel>
            <title>RDF 0.9 Feed</title>
            <link>http://example.com</link>
            <description>RDF 0.9 Feed Description</description>
          </channel>
          <item rdf:about="http://example.com/item1" xmlns:dc="http://purl.org/dc/elements/1.1/">
            <title>Item Title</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
            <dc:creator>John Doe</dc:creator>
            <dc:date>2023-01-01</dc:date>
          </item>
          <item rdf:about="http://example.com/item2">
            <title>Item Without Namespace</title>
            <link>http://example.com/item2</link>
            <description>Item Description</description>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF 0.9 Feed',
        link: 'http://example.com',
        description: 'RDF 0.9 Feed Description',
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            dc: {
              creators: ['John Doe'],
              dates: ['2023-01-01'],
            },
            rdf: { about: 'http://example.com/item1' },
          },
          {
            title: 'Item Without Namespace',
            link: 'http://example.com/item2',
            description: 'Item Description',
            rdf: { about: 'http://example.com/item2' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle mixed case with namespace logic in RDF 1.0', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <RDF:RDF xmlns:RDF="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/" xmlns:DC="http://purl.org/dc/elements/1.1/">
          <CHANNEL>
            <TITLE>Feed Title</TITLE>
            <LINK>http://example.com</LINK>
            <DESCRIPTION>Feed Description</DESCRIPTION>
          </CHANNEL>
          <ITEM RDF:about="http://example.com/item1">
            <TITLE>Item Title</TITLE>
            <LINK>http://example.com/item1</LINK>
            <DESCRIPTION>Item Description</DESCRIPTION>
            <DC:Creator>John Doe</DC:Creator>
          </ITEM>
        </RDF:RDF>
      `
      const expected = {
        title: 'Feed Title',
        link: 'http://example.com',
        description: 'Feed Description',
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            dc: {
              creators: ['John Doe'],
            },
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle self-closing elements with namespace declarations in RDF 1.0', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
          <channel>
            <title>RDF Feed</title>
            <link>http://example.com</link>
            <description>RDF Feed Description</description>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Item 1</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
            <media:thumbnail xmlns:media="http://search.yahoo.com/mrss/" url="http://example.com/thumb.jpg"/>
          </item>
          <item rdf:about="http://example.com/item2">
            <title>Item 2</title>
            <link>http://example.com/item2</link>
            <description>No media namespace here</description>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF Feed',
        link: 'http://example.com',
        description: 'RDF Feed Description',
        items: [
          {
            title: 'Item 1',
            link: 'http://example.com/item1',
            description: 'Item Description',
            media: {
              thumbnails: [
                {
                  url: 'http://example.com/thumb.jpg',
                },
              ],
            },
            rdf: { about: 'http://example.com/item1' },
          },
          {
            title: 'Item 2',
            link: 'http://example.com/item2',
            description: 'No media namespace here',
            rdf: { about: 'http://example.com/item2' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle namespace URIs with leading/trailing whitespace', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:dc="  http://purl.org/dc/elements/1.1/  "
          xmlns:sy=" http://purl.org/rss/1.0/modules/syndication/ "
          xmlns:slash="	http://purl.org/rss/1.0/modules/slash/	"
        >
          <channel rdf:about="http://example.com">
            <title>RDF Feed</title>
            <link>http://example.com</link>
            <description>RDF Feed Description</description>
            <dc:creator>Feed Author</dc:creator>
            <sy:updatePeriod>hourly</sy:updatePeriod>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Item Title</title>
            <link>http://example.com/item1</link>
            <description>Item Description</description>
            <dc:creator>John Doe</dc:creator>
            <dc:date>2023-01-01</dc:date>
            <slash:comments>42</slash:comments>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF Feed',
        link: 'http://example.com',
        description: 'RDF Feed Description',
        dc: {
          creators: ['Feed Author'],
        },
        sy: {
          updatePeriod: 'hourly',
        },
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Item Title',
            link: 'http://example.com/item1',
            description: 'Item Description',
            dc: {
              creators: ['John Doe'],
              dates: ['2023-01-01'],
            },
            slash: {
              comments: 42,
            },
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle malformed namespace declarations in RDF feeds', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:123="http://example.com/invalid"
          xmlns:dc=""
        >
          <channel rdf:about="http://example.com">
            <title>RDF Feed</title>
            <link>http://example.com</link>
            <description>Feed with malformed namespaces</description>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Item Title</title>
            <dc:creator>Should not normalize (empty URI)</dc:creator>
            <123:field>Invalid prefix</123:field>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF Feed',
        link: 'http://example.com',
        description: 'Feed with malformed namespaces',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Item Title',
            dc: {
              creators: ['Should not normalize (empty URI)'],
            },
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle RDF with wrong primary namespace', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rss:RDF
          xmlns:rss="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://example.com/not-rss"
        >
          <channel rss:about="http://example.com">
            <title>RDF with wrong namespace</title>
            <link>http://example.com</link>
          </channel>
          <item rss:about="http://example.com/item1">
            <title>Item Title</title>
          </item>
        </rss:RDF>
      `
      const expected = {
        title: 'RDF with wrong namespace',
        link: 'http://example.com',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Item Title',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should parse a bare root element under the RDF default namespace', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <RDF xmlns="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
          <channel xmlns="http://purl.org/rss/1.0/">
            <title>Bare Root</title>
            <link>https://example.com</link>
          </channel>
        </RDF>
      `
      const expected = {
        title: 'Bare Root',
        link: 'https://example.com',
      }

      expect(parse(value)).toEqual(expected)
    })

    // The channel stop nodes are spelled `rdf.*`, so this pins that they still fire after
    // the root's prefix canonicalizes away: entities inside CDATA stay raw, which only a
    // captured stop node preserves.
    it('should capture stop-node content under a prefixed root', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
          <channel rdf:about="https://example.com">
            <title><![CDATA[Ampersands &amp; <b>markup</b>]]></title>
            <link>https://example.com</link>
          </channel>
        </rdf:RDF>
      `
      const expected = {
        title: 'Ampersands &amp; <b>markup</b>',
        link: 'https://example.com',
        rdf: { about: 'https://example.com' },
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should throw when the root prefix is never declared', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF>
          <channel>
            <title>Undeclared</title>
          </channel>
        </rdf:RDF>
      `
      const throwing = () => parse(value)

      expect(throwing).toThrowError(ParseError)
    })

    it('should handle missing required RDF elements', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:dc="http://purl.org/dc/elements/1.1/"
        >
          <channel rdf:about="">
            <!-- Missing required elements -->
            <dc:creator>Channel Author</dc:creator>
          </channel>
          <item>
            <!-- Missing rdf:about attribute -->
            <title>Item without about</title>
            <dc:creator>Item Author</dc:creator>
          </item>
        </rdf:RDF>
      `
      const expected = {
        dc: {
          creators: ['Channel Author'],
        },
        items: [
          {
            title: 'Item without about',
            dc: {
              creators: ['Item Author'],
            },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    it('should handle namespace conflicts between RDF versions', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
          <channel
            rdf:about="http://example.com"
            xmlns="http://channel.netscape.com/rdf/simple/0.9/"
          >
            <title>RDF 0.9 Channel</title>
            <link>http://example.com</link>
          </channel>
          <item
            rdf:about="http://example.com/item1"
            xmlns="http://purl.org/rss/1.0/"
          >
            <title>RDF 1.0 Item</title>
            <link>http://example.com/item1</link>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'RDF 0.9 Channel',
        link: 'http://example.com',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'RDF 1.0 Item',
            link: 'http://example.com/item1',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      expect(parse(value)).toEqual(expected)
    })

    describe('non-standard namespace URIs', () => {
      it('should work with HTTPS variant and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="https://purl.org/dc/elements/1.1/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work without trailing slash and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="http://purl.org/dc/elements/1.1"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with uppercase URI and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="HTTP://PURL.ORG/DC/ELEMENTS/1.1/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with mixed case URI and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="Http://Purl.Org/Dc/Elements/1.1/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with the Syndication URI without a version and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:syn="http://purl.org/rss/modules/syndication/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
              <syn:updatePeriod>daily</syn:updatePeriod>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          sy: { updatePeriod: 'daily' },
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with uppercase HTTPS URI and custom prefix', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="HTTPS://PURL.ORG/DC/ELEMENTS/1.1/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with URI containing whitespace around it', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dublincore="  http://purl.org/dc/elements/1.1/ "
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dublincore:creator>John</dublincore:creator>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dc: {
                creators: ['John'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should work with DC Terms namespace', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns="http://purl.org/rss/1.0/"
            xmlns:dcterms="http://purl.org/dc/terms/"
          >
            <channel rdf:about="http://example.com">
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Item</title>
              <dcterms:creator>Jane Doe</dcterms:creator>
              <dcterms:title>DC Terms Title</dcterms:title>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          rdf: { about: 'http://example.com' },
          items: [
            {
              title: 'Item',
              dcterms: {
                creators: ['Jane Doe'],
                titles: ['DC Terms Title'],
              },
              rdf: { about: 'http://example.com/item1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('RDF namespace URI variants', () => {
      const expected = {
        title: 'Test Feed',
        link: 'http://example.com',
        description: 'Test Description',
        rdf: { about: 'http://example.com' },
        items: [
          {
            title: 'Test Item',
            link: 'http://example.com/item1',
            rdf: { about: 'http://example.com/item1' },
          },
        ],
      }

      it.each(namespaceUris.rdf)('should parse RDF feed with namespace URI: %s', (uri) => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns:rdf="${uri}"
            xmlns="http://purl.org/rss/1.0/"
          >
            <channel rdf:about="http://example.com">
              <title>Test Feed</title>
              <link>http://example.com</link>
              <description>Test Description</description>
            </channel>
            <item rdf:about="http://example.com/item1">
              <title>Test Item</title>
              <link>http://example.com/item1</link>
            </item>
          </rdf:RDF>
        `

        expect(parse(value)).toEqual(expected)
      })
    })
  })

  it('should parse RDF with atom namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:atom="http://www.w3.org/2005/Atom"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Atom namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Atom namespace</description>
          <atom:link href="http://example.com/feed.rdf" rel="self" type="application/rdf+xml" />
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item with Atom link</title>
          <link>http://example.com/item1</link>
          <atom:link href="http://example.com/item1" rel="alternate" />
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Atom namespace',
      link: 'http://example.com',
      description: 'Test feed with Atom namespace',
      atom: {
        links: [{ href: 'http://example.com/feed.rdf', rel: 'self', type: 'application/rdf+xml' }],
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item with Atom link',
          link: 'http://example.com/item1',
          atom: {
            links: [{ href: 'http://example.com/item1', rel: 'alternate' }],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with dc namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:dc="http://purl.org/dc/elements/1.1/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with DC namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Dublin Core namespace</description>
          <dc:creator>John Doe</dc:creator>
          <dc:publisher>Example Publishing</dc:publisher>
          <dc:language>en-US</dc:language>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>First item</title>
          <link>http://example.com/item1</link>
          <dc:creator>Jane Smith</dc:creator>
          <dc:date>2023-01-15T10:00:00Z</dc:date>
          <dc:subject>Technology</dc:subject>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with DC namespace',
      link: 'http://example.com',
      description: 'Test feed with Dublin Core namespace',
      dc: {
        creators: ['John Doe'],
        publishers: ['Example Publishing'],
        languages: ['en-US'],
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'First item',
          link: 'http://example.com/item1',
          dc: {
            creators: ['Jane Smith'],
            dates: ['2023-01-15T10:00:00Z'],
            subjects: ['Technology'],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with dcterms namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:dcterms="http://purl.org/dc/terms/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with DCTerms</title>
          <link>http://example.com</link>
          <description>Test feed with Dublin Core Terms namespace</description>
          <dcterms:created>2023-01-01T00:00:00.000Z</dcterms:created>
          <dcterms:license>Creative Commons Attribution 4.0</dcterms:license>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>First item</title>
          <link>http://example.com/item1</link>
          <dcterms:created>2023-02-01T00:00:00.000Z</dcterms:created>
          <dcterms:license>MIT License</dcterms:license>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with DCTerms',
      link: 'http://example.com',
      description: 'Test feed with Dublin Core Terms namespace',
      dcterms: {
        created: ['2023-01-01T00:00:00.000Z'],
        licenses: ['Creative Commons Attribution 4.0'],
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'First item',
          link: 'http://example.com/item1',
          dcterms: {
            created: ['2023-02-01T00:00:00.000Z'],
            licenses: ['MIT License'],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with sy namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:sy="http://purl.org/rss/1.0/modules/syndication/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Syndication namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Syndication namespace</description>
          <sy:updatePeriod>hourly</sy:updatePeriod>
          <sy:updateFrequency>2</sy:updateFrequency>
          <sy:updateBase>2023-01-01T00:00:00Z</sy:updateBase>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>First item</title>
          <link>http://example.com/item1</link>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Syndication namespace',
      link: 'http://example.com',
      description: 'Test feed with Syndication namespace',
      sy: {
        updatePeriod: 'hourly',
        updateFrequency: 2,
        updateBase: '2023-01-01T00:00:00Z',
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'First item',
          link: 'http://example.com/item1',
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with content namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:content="http://purl.org/rss/1.0/modules/content/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Content namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Content namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>First item</title>
          <link>http://example.com/item1</link>
          <content:encoded><![CDATA[<p>Full HTML content with <strong>formatting</strong></p>]]></content:encoded>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Content namespace',
      link: 'http://example.com',
      description: 'Test feed with Content namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'First item',
          link: 'http://example.com/item1',
          content: {
            encoded: '<p>Full HTML content with <strong>formatting</strong></p>',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with slash namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:slash="http://purl.org/rss/1.0/modules/slash/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Slash namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Slash namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Slashdot-style item</title>
          <link>http://example.com/item1</link>
          <slash:comments>42</slash:comments>
          <slash:section>technology</slash:section>
          <slash:department>gadgets</slash:department>
          <slash:hit_parade>100,50,25,10,5</slash:hit_parade>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Slash namespace',
      link: 'http://example.com',
      description: 'Test feed with Slash namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Slashdot-style item',
          link: 'http://example.com/item1',
          slash: {
            comments: 42,
            section: 'technology',
            department: 'gadgets',
            hitParade: [100, 50, 25, 10, 5],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with media namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:media="http://search.yahoo.com/mrss/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Media namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Media RSS namespace</description>
          <media:title>Media Feed Title</media:title>
          <media:description>A feed with media content</media:description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Media item</title>
          <link>http://example.com/item1</link>
          <media:content url="http://example.com/video.mp4" type="video/mp4" />
          <media:title>Video Title</media:title>
          <media:thumbnail url="http://example.com/thumb.jpg" width="120" height="90" />
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Media namespace',
      link: 'http://example.com',
      description: 'Test feed with Media RSS namespace',
      media: {
        title: { value: 'Media Feed Title' },
        description: { value: 'A feed with media content' },
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Media item',
          link: 'http://example.com/item1',
          media: {
            contents: [{ url: 'http://example.com/video.mp4', type: 'video/mp4' }],
            title: { value: 'Video Title' },
            thumbnails: [{ url: 'http://example.com/thumb.jpg', width: 120, height: 90 }],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with opensearch namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:openSearch="http://a9.com/-/spec/opensearchrss/1.0/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with OpenSearch namespace</title>
          <link>http://example.com</link>
          <description>Test feed with OpenSearch namespace</description>
          <openSearch:totalResults>120</openSearch:totalResults>
          <openSearch:startIndex>1</openSearch:startIndex>
          <openSearch:itemsPerPage>20</openSearch:itemsPerPage>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with OpenSearch namespace',
      link: 'http://example.com',
      description: 'Test feed with OpenSearch namespace',
      opensearch: {
        totalResults: 120,
        startIndex: 1,
        itemsPerPage: 20,
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with prism namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:prism="http://prismstandard.org/namespaces/1.2/basic/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with PRISM namespace</title>
          <link>http://example.com</link>
          <description>Test feed with PRISM namespace</description>
          <prism:publicationName>Example Journal</prism:publicationName>
          <prism:issn>1234-5678</prism:issn>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
          <prism:doi>10.1000/example.1</prism:doi>
          <prism:volume>12</prism:volume>
          <prism:startingPage>101</prism:startingPage>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with PRISM namespace',
      link: 'http://example.com',
      description: 'Test feed with PRISM namespace',
      prism: {
        publicationName: 'Example Journal',
        issn: '1234-5678',
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          prism: {
            doi: '10.1000/example.1',
            volume: '12',
            startingPage: '101',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with cb namespace', () => {
    // The cb:custom element is constructed: no census feed writes it.
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cb="http://www.cbwiki.net/wiki/index.php/Specification_1.2/"
        xmlns:onecb="http://example.com/rss/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with cb namespace</title>
          <link>http://example.com</link>
          <description>Test feed with RSS-CB namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
          <cb:paper rdf:parseType="Resource">
            <rdf:type rdf:resource="http://www.cbwiki.net/wiki/index.php/RSS-CB_1.2_RDF_Schema#Paper"/>
            <cb:simpleTitle>Foreign Exchange Interventions</cb:simpleTitle>
            <cb:occurrenceDate>2022-06-06</cb:occurrenceDate>
            <cb:resource rdf:parseType="Resource">
              <rdf:type rdf:resource="http://www.cbwiki.net/wiki/index.php/RSS-CB_1.2_RDF_Schema#Resource"/>
              <cb:title>Staff Working Paper 2022-25</cb:title>
              <cb:link>http://example.com/swp2022-25.pdf</cb:link>
            </cb:resource>
            <cb:person rdf:parseType="Resource">
              <rdf:type rdf:resource="http://www.cbwiki.net/wiki/index.php/RSS-CB_1.2_RDF_Schema#Person"/>
              <cb:nameAsWritten>Patrick Alexander</cb:nameAsWritten>
            </cb:person>
            <cb:person rdf:parseType="Resource">
              <rdf:type rdf:resource="http://www.cbwiki.net/wiki/index.php/RSS-CB_1.2_RDF_Schema#Person"/>
              <cb:nameAsWritten>Sami Alpanda</cb:nameAsWritten>
            </cb:person>
            <cb:publicationDate>June 2022</cb:publicationDate>
            <cb:JELCode>F31</cb:JELCode>
            <cb:JELCode>F33</cb:JELCode>
          </cb:paper>
          <cb:custom rdf:parseType="Resource">
            <onecb:contact>Paul Roberts &amp; team</onecb:contact>
          </cb:custom>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with cb namespace',
      link: 'http://example.com',
      description: 'Test feed with RSS-CB namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          cb: {
            paper: {
              simpleTitle: 'Foreign Exchange Interventions',
              occurrenceDate: '2022-06-06',
              resources: [
                {
                  title: 'Staff Working Paper 2022-25',
                  link: 'http://example.com/swp2022-25.pdf',
                },
              ],
              persons: [{ nameAsWritten: 'Patrick Alexander' }, { nameAsWritten: 'Sami Alpanda' }],
              publicationDate: 'June 2022',
              jelCodes: ['F31', 'F33'],
            },
            custom: '<onecb:contact>Paul Roberts &amp; team</onecb:contact>',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with cb namespace in RSS-CB 1.1 statistics', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cb="http://www.cbwiki.net/wiki/index.php/Specification_1.1"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with cb namespace</title>
          <link>http://example.com</link>
          <description>Test feed with RSS-CB 1.1 statistics</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>HK 7.8400 2026-06-22 FRB H10 Hong Kong Dollar</title>
          <link>http://example.com/item1</link>
          <cb:statistics>
            <cb:country>US</cb:country>
            <cb:institutionAbbrev>FRB</cb:institutionAbbrev>
            <cb:otherStatistic>
              <cb:value decimals="4" unit_mult="1" units="Currency">7.8400</cb:value>
              <cb:topic>H10</cb:topic>
              <cb:coverage>Hong Kong Dollar</cb:coverage>
              <cb:observationPeriod frequency="business">2026-06-22</cb:observationPeriod>
              <cb:dataType/>
            </cb:otherStatistic>
          </cb:statistics>
        </item>
        <item rdf:about="http://example.com/item2">
          <title>CHF 0.9190 2026-06-22 ECB Reference rate</title>
          <link>http://example.com/item2</link>
          <cb:statistics>
            <cb:country>U2</cb:country>
            <cb:institutionAbbrev>ECB</cb:institutionAbbrev>
            <cb:exchangeRate>
              <cb:value frequency="daily" decimals="4">0.9190</cb:value>
              <cb:baseCurrency unit_mult="0">EUR</cb:baseCurrency>
              <cb:targetCurrency>CHF</cb:targetCurrency>
              <cb:rateType>Reference rate</cb:rateType>
            </cb:exchangeRate>
          </cb:statistics>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with cb namespace',
      link: 'http://example.com',
      description: 'Test feed with RSS-CB 1.1 statistics',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'HK 7.8400 2026-06-22 FRB H10 Hong Kong Dollar',
          link: 'http://example.com/item1',
          cb: {
            statistics: {
              country: 'US',
              institutionAbbrev: 'FRB',
              otherStatistic: {
                value: { value: 7.84, decimals: 4, unitMult: 1, units: 'Currency' },
                topic: 'H10',
                coverage: 'Hong Kong Dollar',
                observationPeriod: { frequency: 'business', period: '2026-06-22' },
              },
            },
          },
          rdf: { about: 'http://example.com/item1' },
        },
        {
          title: 'CHF 0.9190 2026-06-22 ECB Reference rate',
          link: 'http://example.com/item2',
          cb: {
            statistics: {
              country: 'U2',
              institutionAbbrev: 'ECB',
              exchangeRate: {
                value: { value: 0.919, frequency: 'daily', decimals: 4 },
                baseCurrency: 'EUR',
                baseCurrencyUnitMult: 0,
                targetCurrency: 'CHF',
                rateType: 'Reference rate',
              },
            },
          },
          rdf: { about: 'http://example.com/item2' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  const cbUris: Array<string> = [
    'http://www.cbwiki.net/wiki/index.php/Specification_1.2/',
    'http://www.cbwiki.net/wiki/index.php/Specification_1.1',
    'http://www.bis.org/rss-cb/1.0/',
    'http://staging.bis.org/rss-cb/1.0/',
    'http://www.centralbanks.org/rss-cb/1.1/',
  ]

  it.each(cbUris)('should parse RSS-CB elements under a prefix other than cb: %s', (uri) => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:rsscb="${uri}"
      >
        <item>
          <title>Monetary policy decision</title>
          <rsscb:news>
            <rsscb:simpleTitle>Monetary policy decision</rsscb:simpleTitle>
          </rsscb:news>
        </item>
      </rdf:RDF>
    `
    const expected = {
      items: [
        {
          title: 'Monetary policy decision',
          cb: {
            news: { simpleTitle: 'Monetary policy decision' },
          },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should keep inline markup in cb elements', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cb="http://www.cbwiki.net/wiki/index.php/Specification_1.2/"
      >
        <item>
          <title>CO2 and growth</title>
          <cb:news>
            <cb:simpleTitle>CO<sub>2</sub> and growth</cb:simpleTitle>
          </cb:news>
        </item>
      </rdf:RDF>
    `
    const expected = {
      items: [
        {
          title: 'CO2 and growth',
          cb: {
            news: { simpleTitle: 'CO<sub>2</sub> and growth' },
          },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with cb namespace in the RSS-CB 1.0 layout', () => {
    // Constructed specimen: no census feed writes the RSS-CB 1.0 layout.
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cb="http://www.bis.org/rss-cb/1.0/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with cb namespace</title>
          <link>http://example.com</link>
          <description>Test feed with RSS-CB 1.0</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Speech</title>
          <link>http://example.com/item1</link>
          <cb:application>speech</cb:application>
          <cb:simpleTitle>Financial stability in emerging markets</cb:simpleTitle>
          <cb:occurrenceDate>2006-12-19</cb:occurrenceDate>
          <cb:person type="Author">
            <cb:nameAsWritten>Toshiro Muto</cb:nameAsWritten>
          </cb:person>
          <cb:venue>Mariton Hotel, La Paz, Bolivia</cb:venue>
        </item>
        <item rdf:about="http://example.com/item2">
          <title>Exchange rate</title>
          <link>http://example.com/item2</link>
          <cb:application>statistics</cb:application>
          <cb:institutionAbbrev>NYFed</cb:institutionAbbrev>
          <cb:country>DZ</cb:country>
          <cb:baseCurrency unit_mult="2">CNY</cb:baseCurrency>
          <cb:targetCurrency>CHF</cb:targetCurrency>
          <cb:value frequency="daily" decimals="4">1.1240</cb:value>
          <cb:rateType>noon buying</cb:rateType>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with cb namespace',
      link: 'http://example.com',
      description: 'Test feed with RSS-CB 1.0',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Speech',
          link: 'http://example.com/item1',
          cb: {
            speech: {
              simpleTitle: 'Financial stability in emerging markets',
              occurrenceDate: '2006-12-19',
              persons: [{ type: 'Author', nameAsWritten: 'Toshiro Muto' }],
              venue: 'Mariton Hotel, La Paz, Bolivia',
            },
          },
          rdf: { about: 'http://example.com/item1' },
        },
        {
          title: 'Exchange rate',
          link: 'http://example.com/item2',
          cb: {
            statistics: {
              country: 'DZ',
              institutionAbbrev: 'NYFed',
              exchangeRate: {
                value: { value: 1.124, frequency: 'daily', decimals: 4 },
                baseCurrency: 'CNY',
                baseCurrencyUnitMult: 2,
                targetCurrency: 'CHF',
                rateType: 'noon buying',
              },
            },
          },
          rdf: { about: 'http://example.com/item2' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with cc namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:cc="http://web.resource.org/cc/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with cc namespace</title>
          <link>http://example.com</link>
          <description>Test feed with ccREL namespace</description>
          <cc:license rdf:resource="https://creativecommons.org/licenses/by/4.0/"/>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
          <cc:license rdf:resource="https://creativecommons.org/licenses/by-sa/4.0/"/>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with cc namespace',
      link: 'http://example.com',
      description: 'Test feed with ccREL namespace',
      cc: {
        license: 'https://creativecommons.org/licenses/by/4.0/',
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          cc: {
            license: 'https://creativecommons.org/licenses/by-sa/4.0/',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with wfw namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:wfw="http://wellformedweb.org/CommentAPI/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with WFW namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Well-Formed Web namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item with comments</title>
          <link>http://example.com/item1</link>
          <wfw:comment>https://example.com/posts/item1/comment</wfw:comment>
          <wfw:commentRss>https://example.com/posts/item1/comments/feed</wfw:commentRss>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with WFW namespace',
      link: 'http://example.com',
      description: 'Test feed with Well-Formed Web namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item with comments',
          link: 'http://example.com/item1',
          wfw: {
            comment: 'https://example.com/posts/item1/comment',
            commentRss: 'https://example.com/posts/item1/comments/feed',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with admin namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:admin="http://webns.net/mvcb/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Admin namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Administrative namespace</description>
          <admin:errorReportsTo rdf:resource="mailto:webmaster@example.com"/>
          <admin:generatorAgent rdf:resource="https://example.com/generator?v=3.2"/>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Admin namespace',
      link: 'http://example.com',
      description: 'Test feed with Administrative namespace',
      admin: {
        errorReportsTo: 'mailto:webmaster@example.com',
        generatorAgent: 'https://example.com/generator?v=3.2',
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with pingback namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:pingback="http://madskills.com/public/xml/rss/module/pingback/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Pingback namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Pingback namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
          <pingback:server rdf:resource="http://example.com/pingback/"/>
          <pingback:target rdf:resource="http://example.com/item1"/>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Pingback namespace',
      link: 'http://example.com',
      description: 'Test feed with Pingback namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          pingback: {
            server: 'http://example.com/pingback/',
            target: 'http://example.com/item1',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with trackback namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:trackback="http://madskills.com/public/xml/rss/module/trackback/"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with Trackback namespace</title>
          <link>http://example.com</link>
          <description>Test feed with Trackback namespace</description>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Item title</title>
          <link>http://example.com/item1</link>
          <trackback:ping rdf:resource="http://example.com/trackback/1"/>
          <trackback:about rdf:resource="http://example.org/trackback/2"/>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with Trackback namespace',
      link: 'http://example.com',
      description: 'Test feed with Trackback namespace',
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Item title',
          link: 'http://example.com/item1',
          trackback: {
            ping: 'http://example.com/trackback/1',
            abouts: ['http://example.org/trackback/2'],
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with geo namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:geo="http://www.w3.org/2003/01/geo/wgs84_pos#"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with W3C Basic Geo namespace</title>
          <link>http://example.com</link>
          <description>Test feed with W3C Basic Geo namespace</description>
          <geo:lat>37.7749</geo:lat>
          <geo:long>-122.4194</geo:long>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Location item</title>
          <link>http://example.com/item1</link>
          <geo:lat>26.58</geo:lat>
          <geo:long>-97.83</geo:long>
          <geo:alt>10.5</geo:alt>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with W3C Basic Geo namespace',
      link: 'http://example.com',
      description: 'Test feed with W3C Basic Geo namespace',
      geo: {
        lat: 37.7749,
        long: -122.4194,
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Location item',
          link: 'http://example.com/item1',
          geo: {
            lat: 26.58,
            long: -97.83,
            alt: 10.5,
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should parse RDF with georss namespace', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF
        xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
        xmlns="http://purl.org/rss/1.0/"
        xmlns:georss="http://www.georss.org/georss"
      >
        <channel rdf:about="http://example.com">
          <title>Feed with GeoRSS namespace</title>
          <link>http://example.com</link>
          <description>Test feed with GeoRSS namespace</description>
          <georss:point>45.256 -71.92</georss:point>
        </channel>
        <item rdf:about="http://example.com/item1">
          <title>Location item</title>
          <link>http://example.com/item1</link>
          <georss:point>42.3601 -71.0589</georss:point>
          <georss:featureName>Boston</georss:featureName>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Feed with GeoRSS namespace',
      link: 'http://example.com',
      description: 'Test feed with GeoRSS namespace',
      georss: {
        point: { lat: 45.256, lng: -71.92 },
      },
      rdf: { about: 'http://example.com' },
      items: [
        {
          title: 'Location item',
          link: 'http://example.com/item1',
          georss: {
            point: { lat: 42.3601, lng: -71.0589 },
            featureName: 'Boston',
          },
          rdf: { about: 'http://example.com/item1' },
        },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should handle alternating case items', () => {
    const value = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
        <channel>
          <title>Test Feed</title>
          <link>http://example.com</link>
          <description>Testing alternating case items</description>
        </channel>
        <item rdf:about="http://example.com/1">
          <title>First</title>
        </item>
        <ITEM rdf:about="http://example.com/2">
          <title>Second</title>
        </ITEM>
        <item rdf:about="http://example.com/3">
          <title>Third</title>
        </item>
      </rdf:RDF>
    `
    const expected = {
      title: 'Test Feed',
      link: 'http://example.com',
      description: 'Testing alternating case items',
      items: [
        { title: 'First', rdf: { about: 'http://example.com/1' } },
        { title: 'Second', rdf: { about: 'http://example.com/2' } },
        { title: 'Third', rdf: { about: 'http://example.com/3' } },
      ],
    }

    expect(parse(value)).toEqual(expected)
  })

  describe('with maxItems option', () => {
    const commonValue = `
      <?xml version="1.0" encoding="UTF-8"?>
      <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
        <channel>
          <title>Test Feed</title>
          <link>http://example.com</link>
        </channel>
        <item>
          <title>Item 1</title>
          <link>http://example.com/1</link>
        </item>
        <item>
          <title>Item 2</title>
          <link>http://example.com/2</link>
        </item>
        <item>
          <title>Item 3</title>
          <link>http://example.com/3</link>
        </item>
      </rdf:RDF>
    `

    it('should limit items to specified number', () => {
      const expected = {
        title: 'Test Feed',
        link: 'http://example.com',
        items: [
          {
            title: 'Item 1',
            link: 'http://example.com/1',
          },
          {
            title: 'Item 2',
            link: 'http://example.com/2',
          },
        ],
      }

      expect(parse(commonValue, { maxItems: 2 })).toEqual(expected)
    })

    it('should skip all items when maxItems is 0', () => {
      const expected = {
        title: 'Test Feed',
        link: 'http://example.com',
      }

      expect(parse(commonValue, { maxItems: 0 })).toEqual(expected)
    })

    it('should return all items when maxItems is undefined', () => {
      const expected = {
        title: 'Test Feed',
        link: 'http://example.com',
        items: [
          {
            title: 'Item 1',
            link: 'http://example.com/1',
          },
          {
            title: 'Item 2',
            link: 'http://example.com/2',
          },
          {
            title: 'Item 3',
            link: 'http://example.com/3',
          },
        ],
      }

      expect(parse(commonValue, { maxItems: undefined })).toEqual(expected)
    })
  })

  describe('parseDateFn', () => {
    it('should apply custom parseDateFn to namespace dates', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:dc="http://purl.org/dc/elements/1.1/"
        >
          <channel rdf:about="http://example.com">
            <title>Test</title>
          </channel>
          <item rdf:about="http://example.com/item1">
            <title>Item</title>
            <dc:date>2023-03-15T12:00:00Z</dc:date>
          </item>
        </rdf:RDF>
      `
      const expected = {
        title: 'Test',
        rdf: {
          about: 'http://example.com',
        },
        items: [
          {
            title: 'Item',
            rdf: {
              about: 'http://example.com/item1',
            },
            dc: {
              dates: [new Date('2023-03-15T12:00:00Z')],
            },
          },
        ],
      }
      expect(parse(value, { parseDateFn: (raw) => new Date(raw) })).toEqual(expected)
    })

    it('should apply custom parseDateFn to sy namespace dates', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:sy="http://purl.org/rss/1.0/modules/syndication/"
        >
          <channel rdf:about="http://example.com">
            <title>Test</title>
            <sy:updateBase>2023-03-15T12:00:00Z</sy:updateBase>
          </channel>
        </rdf:RDF>
      `
      const expected = {
        title: 'Test',
        rdf: {
          about: 'http://example.com',
        },
        sy: {
          updateBase: new Date('2023-03-15T12:00:00Z'),
        },
      }
      expect(parse(value, { parseDateFn: (raw) => new Date(raw) })).toEqual(expected)
    })

    it('should propagate error when parseDateFn throws', () => {
      const value = `
        <?xml version="1.0" encoding="UTF-8"?>
        <rdf:RDF
          xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
          xmlns="http://purl.org/rss/1.0/"
          xmlns:dc="http://purl.org/dc/elements/1.1/"
        >
          <channel rdf:about="http://example.com">
            <title>Test</title>
            <dc:date>invalid</dc:date>
          </channel>
        </rdf:RDF>
      `
      const parseDateFn = () => {
        throw new Error('Parse failed')
      }
      const throwing = () => parse(value, { parseDateFn })

      expect(throwing).toThrowError('Parse failed')
    })
  })

  // Edge cases and quirks observed in feeds found in the wild.
  describe('real world feeds', () => {
    describe('character encoding', () => {
      it('should decode HTML numeric character references (RW-E01)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Caf&#233; Blog</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Caf\u00e9 Blog',
          link: 'http://example.com',
          description: 'Test',
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should decode named HTML entities in item title (RW-E03)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>News &ndash; Update</title>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'News \u2013 Update',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('cdata handling', () => {
      it('should handle CDATA in item description (RW-C09)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Item</title>
              <description><![CDATA[<p>HTML with <strong>bold</strong></p>]]></description>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Item',
              description: '<p>HTML with <strong>bold</strong></p>',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should handle CDATA in channel title (RW-C02)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title><![CDATA[Test & Blog]]></title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test & Blog',
          link: 'http://example.com',
          description: 'Test',
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('namespace edge cases', () => {
      it('should parse atom:copyright (Atom 0.3) as rights', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF
            xmlns="http://purl.org/rss/1.0/"
            xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
            xmlns:atom="http://purl.org/atom/ns#"
          >
            <channel>
              <title>Test</title>
              <atom:copyright>Copyright &lt;b>2026&lt;/b></atom:copyright>
            </channel>
            <item>
              <title>Post</title>
              <atom:copyright><![CDATA[Fish &amp; Chips]]></atom:copyright>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          atom: { rights: { value: 'Copyright <b>2026</b>' } },
          items: [
            {
              title: 'Post',
              atom: { rights: { value: 'Fish &amp; Chips' } },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should handle non-standard prefix for dc namespace (RW-NS01)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
                   xmlns="http://purl.org/rss/1.0/"
                   xmlns:dublin="http://purl.org/dc/elements/1.1/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Post</title>
              <dublin:creator>Author</dublin:creator>
              <dublin:date>2024-01-15</dublin:date>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Post',
              dc: {
                creators: ['Author'],
                dates: ['2024-01-15'],
              },
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('missing and empty elements', () => {
      it('should parse item with no description (RW-N08)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Title Only</title>
              <link>http://example.com/1</link>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Title Only',
              link: 'http://example.com/1',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should parse feed with no items (RW-N01)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Empty</title>
              <link>http://example.com</link>
              <description>No items</description>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Empty',
          link: 'http://example.com',
          description: 'No items',
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should handle empty self-closing description (RW-N03)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description/>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('multiple elements', () => {
      it('should parse multiple dc:subject as categories (RW-M04)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
                   xmlns="http://purl.org/rss/1.0/"
                   xmlns:dc="http://purl.org/dc/elements/1.1/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Post</title>
              <dc:subject>Technology</dc:subject>
              <dc:subject>Science</dc:subject>
              <dc:subject>Open Source</dc:subject>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Post',
              dc: {
                subjects: ['Technology', 'Science', 'Open Source'],
              },
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('content:encoded', () => {
      it('should parse content:encoded with complex HTML in CDATA (RW-NS09)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
                   xmlns="http://purl.org/rss/1.0/"
                   xmlns:content="http://purl.org/rss/1.0/modules/content/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Post</title>
              <content:encoded><![CDATA[<div class="post"><h1>Title</h1><p>Text with <a href="https://example.com">link</a></p></div>]]></content:encoded>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Post',
              content: {
                encoded:
                  '<div class="post"><h1>Title</h1><p>Text with <a href="https://example.com">link</a></p></div>',
              },
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('malformed XML resilience', () => {
      it('should handle BOM at start of feed (RW-E10)', () => {
        // biome-ignore lint/plugin/useBlockFixture: The BOM must come before the XML declaration.
        const value = `\uFEFF<?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>BOM Feed</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'BOM Feed',
          link: 'http://example.com',
          description: 'Test',
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should decode &nbsp; entity in item title (RW-E06)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Hello&nbsp;World</title>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Hello\u00A0World',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should parse XML truncated after a closed element (RW-X01)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
        `
        const expected = {
          title: 'Test',
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should throw on XML truncated inside an element (RW-X01)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Incomplete
        `
        const throwing = () => parse(value)

        expect(throwing).toThrowError(MalformedError)
      })

      it('should parse feed with DOCTYPE declaration (RW-X04)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <!DOCTYPE rdf:RDF SYSTEM "https://example.com/rdf.dtd">
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel rdf:about="https://example.com">
              <title>Test</title>
              <link>https://example.com</link>
            </channel>
            <item rdf:about="https://example.com/1">
              <title>Post</title>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'https://example.com',
          items: [
            {
              title: 'Post',
              rdf: { about: 'https://example.com/1' },
            },
          ],
          rdf: { about: 'https://example.com' },
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('double-encoded and special entities', () => {
      it('should single-decode double-encoded entities (RW-E04)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>Tom &amp;amp; Jerry</title>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'Tom &amp; Jerry',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should decode &copy; entity (RW-E07)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>&copy; 2024 Example</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: '\u00A9 2024 Example',
          link: 'http://example.com',
          description: 'Test',
        }

        expect(parse(value)).toEqual(expected)
      })
    })

    describe('multiple items and rdf:about', () => {
      it('should parse multiple items preserving rdf:about on each (RW-M07)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>First</title>
              <link>http://example.com/1</link>
            </item>
            <item rdf:about="http://example.com/2">
              <title>Second</title>
              <link>http://example.com/2</link>
            </item>
            <item rdf:about="http://example.com/3">
              <title>Third</title>
              <link>http://example.com/3</link>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'First',
              link: 'http://example.com/1',
              rdf: { about: 'http://example.com/1' },
            },
            {
              title: 'Second',
              link: 'http://example.com/2',
              rdf: { about: 'http://example.com/2' },
            },
            {
              title: 'Third',
              link: 'http://example.com/3',
              rdf: { about: 'http://example.com/3' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should handle prefixed core elements in RDF feed (RW-NS13)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
                   xmlns:rss="http://purl.org/rss/1.0/">
            <rss:channel>
              <rss:title>Prefixed Feed</rss:title>
              <rss:link>http://example.com</rss:link>
              <rss:description>A feed using prefixed RSS elements</rss:description>
            </rss:channel>
            <rss:item rdf:about="http://example.com/1">
              <rss:title>Prefixed Item</rss:title>
              <rss:link>http://example.com/1</rss:link>
            </rss:item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Prefixed Feed',
          link: 'http://example.com',
          description: 'A feed using prefixed RSS elements',
          items: [
            {
              title: 'Prefixed Item',
              link: 'http://example.com/1',
              rdf: { about: 'http://example.com/1' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should handle item with no rdf:about (RW-N12)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test</title>
              <link>http://example.com</link>
              <description>Test</description>
            </channel>
            <item>
              <title>No About</title>
              <link>http://example.com/1</link>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test',
          link: 'http://example.com',
          description: 'Test',
          items: [
            {
              title: 'No About',
              link: 'http://example.com/1',
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should parse image inside the channel', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns="http://purl.org/rss/1.0/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
            <channel rdf:about="https://example.com/">
              <title>Test Channel</title>
              <image rdf:about="https://example.com/logo.png">
                <url>https://example.com/logo.png</url>
              </image>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test Channel',
          image: {
            url: 'https://example.com/logo.png',
            rdf: { about: 'https://example.com/logo.png' },
          },
          rdf: { about: 'https://example.com/' },
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should keep entities in CDATA of an image inside the channel', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns="http://purl.org/rss/1.0/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
            <channel>
              <title>Test Channel</title>
              <image>
                <title><![CDATA[Fish &amp; Chips]]></title>
                <link><![CDATA[https://example.com/?a=1&amp;b=2]]></link>
                <url><![CDATA[https://example.com/logo.png?a=1&amp;b=2]]></url>
              </image>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test Channel',
          image: {
            title: 'Fish &amp; Chips',
            link: 'https://example.com/?a=1&amp;b=2',
            url: 'https://example.com/logo.png?a=1&amp;b=2',
          },
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should give no image for a channel reference without a root image', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns="http://purl.org/rss/1.0/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
            <channel>
              <title>Test Channel</title>
              <image rdf:resource="https://example.com/logo.png"/>
            </channel>
          </rdf:RDF>
        `
        const expected = { title: 'Test Channel' }

        expect(parse(value)).toEqual(expected)
      })

      it('should keep entities in CDATA of a textinput inside the channel', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns="http://purl.org/rss/1.0/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
            <channel>
              <title>Test Channel</title>
              <textinput>
                <title><![CDATA[Fish &amp; Chips]]></title>
                <description><![CDATA[Find &lt;food&gt;]]></description>
                <name><![CDATA[q&amp;a]]></name>
                <link><![CDATA[https://example.com/?a=1&amp;b=2]]></link>
              </textinput>
            </channel>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test Channel',
          textInput: {
            title: 'Fish &amp; Chips',
            description: 'Find &lt;food&gt;',
            name: 'q&amp;a',
            link: 'https://example.com/?a=1&amp;b=2',
          },
        }

        expect(parse(value)).toEqual(expected)
      })

      it('should give no textInput for a channel reference without a root textinput', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns="http://purl.org/rss/1.0/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
            <channel>
              <title>Test Channel</title>
              <textinput rdf:resource="https://example.com/search"> </textinput>
            </channel>
          </rdf:RDF>
        `
        const expected = { title: 'Test Channel' }

        expect(parse(value)).toEqual(expected)
      })

      it('should parse items as top-level siblings outside channel (RW-X15)', () => {
        const value = `
          <?xml version="1.0" encoding="UTF-8"?>
          <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/">
            <channel>
              <title>Test Channel</title>
              <link>http://example.com</link>
              <description>A test channel</description>
            </channel>
            <item rdf:about="http://example.com/1">
              <title>First Item</title>
              <link>http://example.com/1</link>
            </item>
            <item rdf:about="http://example.com/2">
              <title>Second Item</title>
              <link>http://example.com/2</link>
            </item>
          </rdf:RDF>
        `
        const expected = {
          title: 'Test Channel',
          link: 'http://example.com',
          description: 'A test channel',
          items: [
            {
              title: 'First Item',
              link: 'http://example.com/1',
              rdf: { about: 'http://example.com/1' },
            },
            {
              title: 'Second Item',
              link: 'http://example.com/2',
              rdf: { about: 'http://example.com/2' },
            },
          ],
        }

        expect(parse(value)).toEqual(expected)
      })
    })
  })
})
