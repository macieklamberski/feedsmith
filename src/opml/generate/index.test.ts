import { describe, expect, it } from 'bun:test'
import { GenerateError } from '../../common/errors.js'
import locales from '../../locales.json' with { type: 'json' }
import { generate } from './index.js'

describe('generate', () => {
  const references = ['category', 'directory', 'places', 'script', 'countries', 'subscriptions']

  it.each(references)('should correctly generate %s OPML from JSON', async (reference) => {
    const path = `${import.meta.dir}/../references/${reference}`
    const value = await Bun.file(`${path}.json`).json()
    const expected = await Bun.file(`${path}.opml`).text()

    expect(generate(value)).toBe(expected)
  })

  it('should generate minimal valid OPML', () => {
    const value = {
      body: {
        outlines: [{ text: 'Simple Outline' }],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Simple Outline"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should generate OPML with head information', () => {
    const now = new Date('2023-03-15T12:00:00Z')
    const value = {
      head: {
        title: 'My OPML Document',
        dateCreated: now,
        dateModified: now,
        ownerName: 'John Doe',
        ownerEmail: 'john@example.com',
      },
      body: {
        outlines: [{ text: 'Simple Outline' }],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head>
    <title>My OPML Document</title>
    <dateCreated>Wed, 15 Mar 2023 12:00:00 GMT</dateCreated>
    <dateModified>Wed, 15 Mar 2023 12:00:00 GMT</dateModified>
    <ownerName>John Doe</ownerName>
    <ownerEmail>john@example.com</ownerEmail>
  </head>
  <body>
    <outline text="Simple Outline"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should generate OPML with nested outlines', () => {
    const value = {
      body: {
        outlines: [
          {
            text: 'Category 1',
            outlines: [
              { text: 'Subcategory 1', type: 'rss', xmlUrl: 'https://example.com/feed1.xml' },
              { text: 'Subcategory 2', type: 'rss', xmlUrl: 'https://example.com/feed2.xml' },
            ],
          },
          {
            text: 'Category 2',
            type: 'link',
            url: 'https://example.com',
          },
        ],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Category 1">
      <outline text="Subcategory 1" type="rss" xmlUrl="https://example.com/feed1.xml"/>
      <outline text="Subcategory 2" type="rss" xmlUrl="https://example.com/feed2.xml"/>
    </outline>
    <outline text="Category 2" type="link" url="https://example.com"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should generate OPML with boolean attributes', () => {
    const value = {
      body: {
        outlines: [
          {
            text: 'With Boolean Attributes',
            isComment: true,
            isBreakpoint: false,
          },
        ],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="With Boolean Attributes" isComment="true" isBreakpoint="false"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should generate complete OPML with all fields', () => {
    const now = new Date('2023-03-15T12:00:00Z')

    const value = {
      head: {
        title: 'Complete OPML Example',
        dateCreated: now,
        dateModified: now,
        ownerName: 'John Doe',
        ownerEmail: 'john@example.com',
        ownerId: 'http://example.com/users/john',
        docs: 'http://example.com/docs',
        expansionState: [1, 2, 3],
        vertScrollState: 0,
        windowTop: 100,
        windowLeft: 50,
        windowBottom: 500,
        windowRight: 700,
      },
      body: {
        outlines: [
          {
            text: 'Feed Category',
            outlines: [
              {
                text: 'Example Feed',
                type: 'rss',
                description: 'Example feed description',
                xmlUrl: 'https://example.com/feed.xml',
                htmlUrl: 'https://example.com',
                language: 'en',
                title: 'Example Feed Title',
                version: '2.0',
                url: 'https://example.com/alternate',
              },
            ],
          },
          {
            text: 'Simple Link',
            type: 'link',
            url: 'https://example.com',
          },
        ],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head>
    <title>Complete OPML Example</title>
    <dateCreated>Wed, 15 Mar 2023 12:00:00 GMT</dateCreated>
    <dateModified>Wed, 15 Mar 2023 12:00:00 GMT</dateModified>
    <ownerName>John Doe</ownerName>
    <ownerEmail>john@example.com</ownerEmail>
    <ownerId>http://example.com/users/john</ownerId>
    <docs>http://example.com/docs</docs>
    <expansionState>1,2,3</expansionState>
    <vertScrollState>0</vertScrollState>
    <windowTop>100</windowTop>
    <windowLeft>50</windowLeft>
    <windowBottom>500</windowBottom>
    <windowRight>700</windowRight>
  </head>
  <body>
    <outline text="Feed Category">
      <outline text="Example Feed" type="rss" description="Example feed description" xmlUrl="https://example.com/feed.xml" htmlUrl="https://example.com" language="en" title="Example Feed Title" version="2.0" url="https://example.com/alternate"/>
    </outline>
    <outline text="Simple Link" type="link" url="https://example.com"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should handle outlines with empty arrays', () => {
    const value = {
      body: {
        outlines: [
          {
            text: 'Empty Outlines',
            outlines: [],
          },
        ],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Empty Outlines"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  describe('error types', () => {
    it('should throw GenerateError for invalid OPML structure', () => {
      const value = {
        head: {
          title: 'Invalid OPML',
        },
      }
      const throwing = () => generate(value)

      expect(throwing).toThrow(GenerateError)
      expect(throwing).toThrow(locales.errors.invalidInputOpml)
    })

    it('should throw GenerateError for body with empty outlines', () => {
      const value = {
        body: {
          outlines: [],
        },
      }
      const throwing = () => generate(value)

      expect(throwing).toThrow(GenerateError)
      expect(throwing).toThrow(locales.errors.invalidInputOpml)
    })
  })

  it('should properly encode special characters in attributes', () => {
    const value = {
      body: {
        outlines: [
          {
            text: 'Special & Characters > Need "Escaping"',
            url: 'https://example.com?param1=value&param2=value',
          },
        ],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Special &amp; Characters &gt; Need &quot;Escaping&quot;" url="https://example.com?param1=value&amp;param2=value"/>
  </body>
</opml>
`

    expect(generate(value)).toBe(expected)
  })

  it('should write line breaks in an outline as character references', () => {
    const value = {
      body: { outlines: [{ text: 'Real World Fitness\nWeekly' }] },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Real World Fitness&#10;Weekly"/>
  </body>
</opml>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate OPML with stylesheets', () => {
    const value = {
      body: {
        outlines: [{ text: 'Simple Outline' }],
      },
    }
    const options = {
      stylesheets: [{ type: 'text/xsl', href: '/styles/opml.xsl' }],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<?xml-stylesheet type="text/xsl" href="/styles/opml.xsl"?>
<opml version="2.0">
  <body>
    <outline text="Simple Outline"/>
  </body>
</opml>
`

    expect(generate(value, options)).toBe(expected)
  })

  describe('strict mode', () => {
    it('should require outline text in strict mode', () => {
      const value = {
        body: {
          outlines: [{ type: 'rss', xmlUrl: 'https://example.com/feed.xml' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline type="rss" xmlUrl="https://example.com/feed.xml"/>
  </body>
</opml>
`

      // @ts-expect-error: This is for testing purposes.
      expect(generate(value, { strict: true })).toBe(expected)
    })

    it('should accept outlines with text in strict mode', () => {
      const value = {
        body: {
          outlines: [{ text: 'Feed', type: 'rss', xmlUrl: 'https://example.com/feed.xml' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Feed" type="rss" xmlUrl="https://example.com/feed.xml"/>
  </body>
</opml>
`

      expect(generate(value, { strict: true })).toBe(expected)
    })

    it('should require nested outline text in strict mode', () => {
      const value = {
        body: {
          outlines: [
            {
              text: 'Category',
              outlines: [{ type: 'rss', xmlUrl: 'https://example.com/feed.xml' }],
            },
          ],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Category">
      <outline type="rss" xmlUrl="https://example.com/feed.xml"/>
    </outline>
  </body>
</opml>
`

      // @ts-expect-error: This is for testing purposes.
      expect(generate(value, { strict: true })).toBe(expected)
    })

    it('should accept nested outlines with text in strict mode', () => {
      const value = {
        body: {
          outlines: [
            {
              text: 'Category',
              outlines: [{ text: 'Feed', type: 'rss', xmlUrl: 'https://example.com/feed.xml' }],
            },
          ],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Category">
      <outline text="Feed" type="rss" xmlUrl="https://example.com/feed.xml"/>
    </outline>
  </body>
</opml>
`

      expect(generate(value, { strict: true })).toBe(expected)
    })

    it('should accept partial document in lenient mode', () => {
      const value = {
        body: {
          outlines: [{ type: 'rss', xmlUrl: 'https://example.com/feed.xml' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline type="rss" xmlUrl="https://example.com/feed.xml"/>
  </body>
</opml>
`

      expect(generate(value)).toBe(expected)
    })
  })

  describe('partial documents and string dates', () => {
    it('should accept partial documents', () => {
      const value = {
        body: {
          outlines: [{ text: 'Test Outline' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Test Outline"/>
  </body>
</opml>
`

      expect(generate(value)).toBe(expected)
    })

    it('should accept string dates', () => {
      const value = {
        head: {
          title: 'Test OPML',
          dateCreated: '2023-01-01T00:00:00.000Z',
          dateModified: '2023-01-02T00:00:00.000Z',
        },
        body: {
          outlines: [{ text: 'Test Outline' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head>
    <title>Test OPML</title>
    <dateCreated>Sun, 01 Jan 2023 00:00:00 GMT</dateCreated>
    <dateModified>Mon, 02 Jan 2023 00:00:00 GMT</dateModified>
  </head>
  <body>
    <outline text="Test Outline"/>
  </body>
</opml>
`

      expect(generate(value)).toBe(expected)
    })

    it('should preserve invalid date strings', () => {
      const value = {
        head: {
          title: 'Test OPML',
          dateCreated: 'not-a-valid-date',
          dateModified: 'also-invalid',
        },
        body: {
          outlines: [{ text: 'Test Outline' }],
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head>
    <title>Test OPML</title>
    <dateCreated>not-a-valid-date</dateCreated>
    <dateModified>also-invalid</dateModified>
  </head>
  <body>
    <outline text="Test Outline"/>
  </body>
</opml>
`

      expect(generate(value)).toBe(expected)
    })

    describe('custom attributes', () => {
      it('should generate OPML with custom attributes when specified in options', () => {
        const value = {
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
            ],
          },
        }
        const options = {
          extraOutlineAttributes: ['customRating', 'customTags'],
        }
        const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <head>
    <title>Test OPML</title>
  </head>
  <body>
    <outline text="Feed 1" type="rss" xmlUrl="https://example.com/feed1.xml" customRating="5" customTags="tech,news"/>
  </body>
</opml>
`

        expect(generate(value, options)).toBe(expected)
      })

      it('should not include custom attributes when not specified in options', () => {
        const value = {
          body: {
            outlines: [
              {
                text: 'Feed',
                type: 'rss',
                xmlUrl: 'https://example.com/feed.xml',
                customRating: '5',
                customTags: 'tech',
              },
            ],
          },
        }
        const expected = `<?xml version="1.0" encoding="utf-8"?>
<opml version="2.0">
  <body>
    <outline text="Feed" type="rss" xmlUrl="https://example.com/feed.xml"/>
  </body>
</opml>
`

        expect(generate(value)).toBe(expected)
      })
    })
  })
})
