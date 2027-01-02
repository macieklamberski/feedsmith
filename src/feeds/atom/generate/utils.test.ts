import { describe, expect, it } from 'bun:test'
import {
  createNamespaceSetter,
  generateAuthor,
  generateCategory,
  generateContent,
  generateEntry,
  generateFeed,
  generateGenerator,
  generateLink,
  generatePerson,
  generateSource,
  generateText,
  generateXhtmlValue,
} from './utils.js'

describe('createNamespaceSetter', () => {
  it('should return function that adds prefix when prefix is provided', () => {
    const key = createNamespaceSetter('atom:')

    expect(key('title')).toBe('atom:title')
    expect(key('link')).toBe('atom:link')
    expect(key('updated')).toBe('atom:updated')
  })

  it('should return function that returns key unchanged when prefix is undefined', () => {
    const key = createNamespaceSetter(undefined)

    expect(key('title')).toBe('title')
    expect(key('link')).toBe('link')
    expect(key('updated')).toBe('updated')
  })

  it('should return function that returns key unchanged when prefix is empty string', () => {
    const key = createNamespaceSetter('')

    expect(key('title')).toBe('title')
    expect(key('link')).toBe('link')
    expect(key('updated')).toBe('updated')
  })

  it('should handle various key formats correctly', () => {
    const key = createNamespaceSetter('ns:')

    expect(key('simple')).toBe('ns:simple')
    expect(key('camelCase')).toBe('ns:camelCase')
    expect(key('kebab-case')).toBe('ns:kebab-case')
    expect(key('snake_case')).toBe('ns:snake_case')
    expect(key('123numeric')).toBe('ns:123numeric')
  })
})

describe('generateXhtmlValue', () => {
  it('should wrap a well-formed value in a div', () => {
    const value = '<p>Text</p>'
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>Text</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should keep entities escaped in a well-formed value', () => {
    const value = '<p>a &lt; b &amp; c &#60;d&#62;</p>'
    const expected = {
      '#text':
        '<div xmlns="http://www.w3.org/1999/xhtml"><p>a &lt; b &amp; c &#60;d&#62;</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should return undefined when the value is not well-formed XML', () => {
    expect(generateXhtmlValue('<p>Hello<br>world</p>')).toBeUndefined()
  })

  it('should return undefined when the value closes the wrapper early', () => {
    expect(generateXhtmlValue('</div><p>injected</p>')).toBeUndefined()
  })

  it('should return undefined when a control character breaks a tag name', () => {
    const value = '<p\u000C>Text</p>'

    expect(generateXhtmlValue(value)).toBeUndefined()
  })

  it('should replace a control character in a well-formed value', () => {
    const value = '<p>a\u000Bb</p>'
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>a\uFFFDb</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should return undefined when the value carries an HTML-only entity', () => {
    expect(generateXhtmlValue('<p>a&nbsp;b</p>')).toBeUndefined()
  })

  it('should escape a bare ampersand in an attribute', () => {
    const value = '<a href="https://example.com/?a=1&b=2">Link</a>'
    const expected = {
      '#text':
        '<div xmlns="http://www.w3.org/1999/xhtml"><a href="https://example.com/?a=1&amp;b=2">Link</a></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should escape a bare ampersand in text', () => {
    const value = '<p>Salt & pepper</p>'
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>Salt &amp; pepper</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should return undefined for a bare ampersand in a value with a CDATA section', () => {
    const value = '<p><![CDATA[Salt & pepper]]></p>'

    expect(generateXhtmlValue(value)).toBeUndefined()
  })

  it('should return undefined for entity names XML cannot resolve', () => {
    expect(generateXhtmlValue('<p>a&_foo;b</p>')).toBeUndefined()
    expect(generateXhtmlValue('<p>a&my-entity;b</p>')).toBeUndefined()
  })

  it('should return undefined for malformed character references', () => {
    expect(generateXhtmlValue('<p>a&#;b</p>')).toBeUndefined()
    expect(generateXhtmlValue('<p>a&#x;b</p>')).toBeUndefined()
    // XML allows only a lowercase x in a character reference.
    expect(generateXhtmlValue('<p>a&#X41;b</p>')).toBeUndefined()
  })

  it('should keep the predefined entities and valid character references', () => {
    const value = '<p>a&amp;b &#13; &#x1F600;</p>'
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>a&amp;b &#13; &#x1F600;</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should encode a carriage return as a character reference', () => {
    const value = '<p>a\r\nb</p>'
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>a&#13;\nb</p></div>\n',
    }

    expect(generateXhtmlValue(value)).toEqual(expected)
  })

  it('should return undefined for empty and non-string values', () => {
    expect(generateXhtmlValue('')).toBeUndefined()
    expect(generateXhtmlValue('   ')).toBeUndefined()
    expect(generateXhtmlValue(undefined)).toBeUndefined()
  })
})

describe('generateText', () => {
  it('should escape attribute values of an xhtml construct', () => {
    const value = {
      value: '<p>ok</p>',
      type: 'xhtml',
      xml: { base: 'https://example.com/a?b=1&c=2' },
    }
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>ok</p></div>\n',
      '@type': 'xhtml',
      '@xml:base': 'https://example.com/a?b=1&amp;c=2',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should escape a quote in attribute values of an xhtml construct', () => {
    const value = {
      value: '<p>ok</p>',
      type: 'xhtml',
      xml: { base: 'https://example.com/a"b' },
    }
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>ok</p></div>\n',
      '@type': 'xhtml',
      '@xml:base': 'https://example.com/a&quot;b',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should emit a value that is not well-formed XML as type html', () => {
    const value = {
      value: '<p>Hello<br>world</p>',
      type: 'xhtml',
    }
    const expected = {
      '#cdata': '<p>Hello<br>world</p>',
      '@type': 'html',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should route a padded type to the same path as the emitted attribute', () => {
    const value = {
      value: '<p>ok</p>',
      type: ' xhtml',
    }
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><p>ok</p></div>\n',
      '@type': 'xhtml',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should leave attributes of a non-xhtml construct to the builder', () => {
    const value = {
      value: 'plain',
      type: 'text',
      xml: { base: 'https://example.com/?a=1&b=2' },
    }
    const expected = {
      '#text': 'plain',
      '@type': 'text',
      '@xml:base': 'https://example.com/?a=1&b=2',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should generate text with value only', () => {
    const value = { value: 'Hello World' }
    const expected = { '#text': 'Hello World' }

    expect(generateText(value)).toEqual(expected)
  })

  it('should generate text with value and type', () => {
    const value = {
      value: 'HTML content',
      type: 'html',
    }
    const expected = {
      '#text': 'HTML content',
      '@type': 'html',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should return undefined for empty value', () => {
    const value = { value: '' }

    expect(generateText(value)).toBeUndefined()
  })

  it('should return undefined for whitespace-only value', () => {
    const value = { value: '   ' }

    expect(generateText(value)).toBeUndefined()
  })

  it('should return undefined for an empty value with a type', () => {
    expect(generateText({ value: '', type: 'xhtml' })).toBeUndefined()
    expect(generateText({ value: '   ', type: 'xhtml' })).toBeUndefined()
    expect(generateText({ value: '', type: 'text' })).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(generateText(undefined)).toBeUndefined()
  })

  it('should filter out undefined type', () => {
    const value = {
      value: 'Content',
      type: undefined,
    }
    const expected = { '#text': 'Content' }

    expect(generateText(value)).toEqual(expected)
  })

  it('should generate text with xml namespace attributes', () => {
    const value = {
      value: 'Contenu en français',
      type: 'text',
      xml: {
        lang: 'fr',
        base: 'http://example.org/',
      },
    }
    const expected = {
      '#text': 'Contenu en français',
      '@type': 'text',
      '@xml:lang': 'fr',
      '@xml:base': 'http://example.org/',
    }

    expect(generateText(value)).toEqual(expected)
  })

  it('should generate text with only xml namespace attributes', () => {
    const value = {
      value: 'English summary',
      xml: {
        lang: 'en',
      },
    }
    const expected = {
      '#text': 'English summary',
      '@xml:lang': 'en',
    }

    expect(generateText(value)).toEqual(expected)
  })
})

describe('generateContent', () => {
  it('should generate content with value only', () => {
    const value = { value: 'Content text' }
    const expected = { '#text': 'Content text' }

    expect(generateContent(value)).toEqual(expected)
  })

  it('should generate content with value, type and src', () => {
    const value = {
      value: 'Content text',
      type: 'html',
      src: 'https://example.com/content',
    }
    const expected = {
      '#text': 'Content text',
      '@type': 'html',
      '@src': 'https://example.com/content',
    }

    expect(generateContent(value)).toEqual(expected)
  })

  it('should emit a value that is not well-formed XML as type html', () => {
    const value = {
      value: '<p>Hello<br>world</p>',
      type: 'xhtml',
    }
    const expected = {
      '#cdata': '<p>Hello<br>world</p>',
      '@type': 'html',
    }

    expect(generateContent(value)).toEqual(expected)
  })

  it('should generate content with only src attribute', () => {
    const value = {
      type: 'video/mp4',
      src: 'https://example.com/video.mp4',
    }
    const expected = {
      '@type': 'video/mp4',
      '@src': 'https://example.com/video.mp4',
    }

    expect(generateContent(value)).toEqual(expected)
  })

  it('should return undefined for non-object input', () => {
    expect(generateContent(undefined)).toBeUndefined()
  })

  it('should return undefined for empty object', () => {
    const value = {}

    expect(generateContent(value)).toBeUndefined()
  })

  it('should generate content with xml namespace attributes', () => {
    const value = {
      value: '<div>XHTML content</div>',
      type: 'xhtml',
      xml: {
        base: 'http://example.org/entry/1',
        lang: 'en-US',
      },
    }
    const expected = {
      '#text': '<div xmlns="http://www.w3.org/1999/xhtml"><div>XHTML content</div></div>\n',
      '@type': 'xhtml',
      '@xml:base': 'http://example.org/entry/1',
      '@xml:lang': 'en-US',
    }

    expect(generateContent(value)).toEqual(expected)
  })
})

describe('generateLink', () => {
  it('should generate valid link object with all properties', () => {
    const value = {
      href: 'https://example.com/feed.xml',
      rel: 'self',
      type: 'application/atom+xml',
      hreflang: 'en',
      title: 'Example Feed',
      length: 1024,
    }
    const expected = {
      '@href': 'https://example.com/feed.xml',
      '@rel': 'self',
      '@type': 'application/atom+xml',
      '@hreflang': 'en',
      '@title': 'Example Feed',
      '@length': 1024,
    }

    expect(generateLink(value)).toEqual(expected)
  })

  it('should generate link with minimal properties (href only)', () => {
    const value = {
      href: 'https://example.com',
    }
    const expected = {
      '@href': 'https://example.com',
    }

    expect(generateLink(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      href: undefined,
      rel: undefined,
      type: undefined,
    }

    expect(generateLink(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateLink(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateLink(undefined)).toBeUndefined()
  })

  it('should generate link with thr namespace attributes', () => {
    const value = {
      href: 'https://example.com/comments',
      rel: 'replies',
      type: 'application/atom+xml',
      thr: {
        count: 5,
        updated: new Date('2023-03-15T12:00:00Z'),
      },
    }
    const expected = {
      '@href': 'https://example.com/comments',
      '@rel': 'replies',
      '@type': 'application/atom+xml',
      '@thr:count': 5,
      '@thr:updated': '2023-03-15T12:00:00.000Z',
    }

    expect(generateLink(value)).toEqual(expected)
  })
})

describe('generateAuthor', () => {
  it('should skip activity namespace properties when Atom is used as a namespace', () => {
    const value = {
      name: 'balleyne',
      activity: {
        id: 'https://example.com/user/1',
        objectType: 'http://activitystrea.ms/schema/1.0/person',
      },
    }
    const expected = {
      'atom:name': 'balleyne',
    }

    expect(generateAuthor(value, { prefix: 'atom:', asNamespace: true })).toEqual(expected)
  })

  it('should generate person properties', () => {
    const value = {
      name: 'balleyne',
      uri: 'https://example.com/user/1',
    }
    const expected = {
      name: 'balleyne',
      uri: 'https://example.com/user/1',
    }

    expect(generateAuthor(value)).toEqual(expected)
  })

  it('should generate activity namespace properties', () => {
    const value = {
      name: 'balleyne',
      activity: {
        objectType: 'http://activitystrea.ms/schema/1.0/person',
      },
    }
    const expected = {
      name: 'balleyne',
      'activity:object-type': 'http://activitystrea.ms/schema/1.0/person',
    }

    expect(generateAuthor(value)).toEqual(expected)
  })

  it('should return undefined for non-object inputs', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateAuthor('string')).toBeUndefined()
    expect(generateAuthor(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateAuthor(null)).toBeUndefined()
  })
})

describe('generatePerson', () => {
  it('should generate valid person object with all properties', () => {
    const value = {
      name: 'John Doe',
      uri: 'https://example.com/john',
      email: 'john@example.com',
    }
    const expected = {
      name: 'John Doe',
      uri: 'https://example.com/john',
      email: 'john@example.com',
    }

    expect(generatePerson(value)).toEqual(expected)
  })

  it('should generate person with minimal properties (name only)', () => {
    const value = {
      name: 'John Doe',
    }
    const expected = {
      name: 'John Doe',
    }

    expect(generatePerson(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      name: undefined,
      uri: undefined,
      email: undefined,
    }

    expect(generatePerson(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generatePerson(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generatePerson(undefined)).toBeUndefined()
  })
})

describe('generateCategory', () => {
  it('should generate valid category object with all properties', () => {
    const value = {
      term: 'technology',
      scheme: 'https://example.com/categories',
      label: 'Technology',
    }
    const expected = {
      '@term': 'technology',
      '@scheme': 'https://example.com/categories',
      '@label': 'Technology',
    }

    expect(generateCategory(value)).toEqual(expected)
  })

  it('should generate category with minimal properties (term only)', () => {
    const value = {
      term: 'technology',
    }
    const expected = {
      '@term': 'technology',
    }

    expect(generateCategory(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      term: undefined,
      scheme: undefined,
      label: undefined,
    }

    expect(generateCategory(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateCategory(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateCategory(undefined)).toBeUndefined()
  })
})

describe('generateGenerator', () => {
  it('should generate valid generator object with all properties', () => {
    const value = {
      text: 'Example Generator',
      uri: 'https://example.com/generator',
      version: '1.0',
    }
    const expected = {
      '#text': 'Example Generator',
      '@uri': 'https://example.com/generator',
      '@version': '1.0',
    }

    expect(generateGenerator(value)).toEqual(expected)
  })

  it('should generate generator with minimal properties (text only)', () => {
    const value = {
      text: 'Simple Generator',
    }
    const expected = {
      '#text': 'Simple Generator',
    }

    expect(generateGenerator(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      text: undefined,
      uri: undefined,
      version: undefined,
    }

    expect(generateGenerator(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateGenerator(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateGenerator(undefined)).toBeUndefined()
  })
})

describe('generateSource', () => {
  it('should generate valid source object with all properties', () => {
    const date = new Date('2023-03-15T12:00:00Z')
    const value = {
      authors: [{ name: 'John Doe' }],
      categories: [{ term: 'technology' }],
      contributors: [{ name: 'Jane Smith' }],
      generator: { text: 'Generator' },
      icon: 'https://example.com/icon.png',
      id: 'https://example.com/source',
      links: [{ href: 'https://example.com' }],
      logo: 'https://example.com/logo.png',
      rights: { value: 'Copyright 2023' },
      subtitle: { value: 'Source subtitle' },
      title: { value: 'Source Title' },
      updated: date,
    }
    const expected = {
      author: [{ name: 'John Doe' }],
      category: [{ '@term': 'technology' }],
      contributor: [{ name: 'Jane Smith' }],
      generator: { '#text': 'Generator' },
      icon: 'https://example.com/icon.png',
      id: 'https://example.com/source',
      link: [{ '@href': 'https://example.com' }],
      logo: 'https://example.com/logo.png',
      rights: { '#text': 'Copyright 2023' },
      subtitle: { '#text': 'Source subtitle' },
      title: { '#text': 'Source Title' },
      updated: '2023-03-15T12:00:00.000Z',
    }

    expect(generateSource(value)).toEqual(expected)
  })

  it('should generate source with minimal properties', () => {
    const value = {
      id: 'https://example.com/source',
      title: { value: 'Minimal Source' },
    }
    const expected = {
      id: 'https://example.com/source',
      title: { '#text': 'Minimal Source' },
    }

    expect(generateSource(value)).toEqual(expected)
  })

  it('should handle empty arrays', () => {
    const value = {
      id: 'https://example.com/source',
      title: { value: 'Source with empty arrays' },
      authors: [],
      categories: [],
      links: [],
    }
    const expected = {
      id: 'https://example.com/source',
      title: { '#text': 'Source with empty arrays' },
    }

    expect(generateSource(value)).toEqual(expected)
  })

  it('should handle invalid date objects', () => {
    const value = {
      id: 'https://example.com/source',
      title: { value: 'Source with invalid date' },
      updated: new Date('invalid-date'),
    }
    const expected = {
      id: 'https://example.com/source',
      title: { '#text': 'Source with invalid date' },
    }

    expect(generateSource(value)).toEqual(expected)
  })

  it('should write activity object type on authors but not on contributors', () => {
    const value = {
      id: 'https://example.com/feed',
      authors: [
        {
          name: 'balleyne',
          activity: { objectType: 'http://activitystrea.ms/schema/1.0/person' },
        },
      ],
      contributors: [
        {
          name: 'jk',
          activity: { objectType: 'http://activitystrea.ms/schema/1.0/person' },
        },
      ],
    }
    const expected = {
      author: [
        {
          name: 'balleyne',
          'activity:object-type': 'http://activitystrea.ms/schema/1.0/person',
        },
      ],
      contributor: [{ name: 'jk' }],
      id: 'https://example.com/feed',
    }

    expect(generateSource(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      id: undefined,
      title: undefined,
      updated: undefined,
    }

    expect(generateSource(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateSource(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateSource(undefined)).toBeUndefined()
  })
})

describe('generateEntry', () => {
  it('should generate valid entry object with all properties', () => {
    const value = {
      authors: [{ name: 'John Doe' }],
      categories: [{ term: 'technology' }],
      content: { value: 'Entry content here' },
      contributors: [{ name: 'Jane Smith' }],
      id: 'https://example.com/entry/1',
      links: [{ href: 'https://example.com/entry/1' }],
      published: new Date('2023-03-10T08:00:00Z'),
      rights: { value: 'Copyright 2023' },
      source: { id: 'https://example.com/source', title: { value: 'Source' } },
      summary: { value: 'Entry summary' },
      title: { value: 'Entry Title' },
      updated: new Date('2023-03-15T12:00:00Z'),
    }
    const expected = {
      author: [{ name: 'John Doe' }],
      category: [{ '@term': 'technology' }],
      content: { '#text': 'Entry content here' },
      contributor: [{ name: 'Jane Smith' }],
      id: 'https://example.com/entry/1',
      link: [{ '@href': 'https://example.com/entry/1' }],
      published: '2023-03-10T08:00:00.000Z',
      rights: { '#text': 'Copyright 2023' },
      source: { id: 'https://example.com/source', title: { '#text': 'Source' } },
      summary: { '#text': 'Entry summary' },
      title: { '#text': 'Entry Title' },
      updated: '2023-03-15T12:00:00.000Z',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with minimal properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Minimal Entry' },
      updated: new Date('2023-03-15T12:00:00Z'),
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Minimal Entry' },
      updated: '2023-03-15T12:00:00.000Z',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should handle empty arrays', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with empty arrays' },
      updated: new Date('2023-03-15T12:00:00Z'),
      authors: [],
      categories: [],
      links: [],
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with empty arrays' },
      updated: '2023-03-15T12:00:00.000Z',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should handle invalid date objects', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with invalid dates' },
      published: new Date('invalid-date'),
      updated: new Date(Number.NaN),
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with invalid dates' },
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      id: undefined,
      title: undefined,
      content: undefined,
    }

    expect(generateEntry(value)).toBeUndefined()
  })

  it('should exclude namespace properties when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with namespaces' },
      dc: {
        creators: ['Jane Smith'],
        dates: [new Date('2023-02-01T00:00:00Z')],
      },
      slash: {
        section: 'Technology',
        comments: 42,
      },
      thr: {
        total: 5,
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with namespaces' },
    }

    expect(generateEntry(value, { asNamespace: true })).toEqual(expected)
  })

  it('should include namespace properties when asNamespace is false or undefined', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with namespaces' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dc: {
        creators: ['Jane Smith'],
        dates: [new Date('2023-02-01T00:00:00Z')],
      },
      slash: {
        section: 'Technology',
        comments: 42,
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with namespaces' },
      updated: '2023-03-15T12:00:00.000Z',
      'dc:creator': ['Jane Smith'],
      'dc:date': ['2023-02-01T00:00:00.000Z'],
      'slash:section': 'Technology',
      'slash:comments': 42,
    }

    expect(generateEntry(value, { asNamespace: false })).toEqual(expected)
    expect(generateEntry(value)).toEqual(expected)
  })

  it('should apply prefix when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with prefix' },
      updated: new Date('2023-03-15T12:00:00Z'),
    }
    const expected = {
      'atom:id': 'https://example.com/entry/1',
      'atom:title': { '#text': 'Entry with prefix' },
      'atom:updated': '2023-03-15T12:00:00.000Z',
    }

    expect(generateEntry(value, { prefix: 'atom:' })).toEqual(expected)
  })

  it('should apply prefix to author and contributor elements', () => {
    const value = {
      authors: [{ name: 'John Doe', email: 'john@example.com' }],
      contributors: [{ name: 'Jane Smith', uri: 'https://example.com/jane' }],
    }
    const expected = {
      'atom:author': [{ 'atom:name': 'John Doe', 'atom:email': 'john@example.com' }],
      'atom:contributor': [{ 'atom:name': 'Jane Smith', 'atom:uri': 'https://example.com/jane' }],
    }

    expect(generateEntry(value, { prefix: 'atom:' })).toEqual(expected)
  })

  it('should apply prefix and exclude namespaces when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with prefix and namespaces' },
      dc: {
        creators: ['Jane Smith'],
      },
    }
    const expected = {
      'atom:id': 'https://example.com/entry/1',
      'atom:title': { '#text': 'Entry with prefix and namespaces' },
    }

    expect(generateEntry(value, { prefix: 'atom:', asNamespace: true })).toEqual(expected)
  })

  it('should generate entry with only namespace properties', () => {
    const value = {
      georss: {
        point: { lat: 40.689, lng: -74.044 },
      },
    }
    const expected = {
      'georss:point': '40.689 -74.044',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateEntry(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateEntry(undefined)).toBeUndefined()
  })

  it('should generate entry with dc namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with DC namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dc: {
        creators: ['Jane Smith'],
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with DC namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'dc:creator': ['Jane Smith'],
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with dcterms namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with DCTerms namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dcterms: {
        created: [new Date('2023-02-01T00:00:00Z')],
        licenses: ['MIT License'],
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with DCTerms namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'dcterms:created': ['2023-02-01T00:00:00.000Z'],
      'dcterms:license': ['MIT License'],
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with slash namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Slash namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      slash: {
        section: 'Technology',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Slash namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'slash:section': 'Technology',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with itunes namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with iTunes namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      itunes: {
        title: 'Episode 1 - Special Title',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with iTunes namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'itunes:title': 'Episode 1 - Special Title',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with psc namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with PSC chapters' },
      updated: new Date('2023-03-15T12:00:00Z'),
      psc: {
        chapters: [
          { start: '00:00:00', title: 'Introduction', href: 'https://example.com/intro' },
          { start: '00:05:30', title: 'Main Content' },
        ],
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with PSC chapters' },
      updated: '2023-03-15T12:00:00.000Z',
      'psc:chapters': {
        'psc:chapter': [
          {
            '@start': '00:00:00',
            '@title': 'Introduction',
            '@href': 'https://example.com/intro',
          },
          {
            '@start': '00:05:30',
            '@title': 'Main Content',
          },
        ],
      },
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with media namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Media namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      media: {
        title: {
          value: 'Media Entry Title',
        },
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Media namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'media:title': {
        '#text': 'Media Entry Title',
      },
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with googleplay namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Google Play namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      googleplay: {
        author: 'Episode Guest Speaker',
        description: 'A detailed episode description',
        explicit: false,
        block: false,
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Google Play namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'googleplay:author': 'Episode Guest Speaker',
      'googleplay:description': 'A detailed episode description',
      'googleplay:explicit': 'no',
      'googleplay:block': 'no',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with ccREL namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with ccREL namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      cc: {
        license: 'https://creativecommons.org/licenses/by/4.0/',
        morePermissions: 'https://example.com/additional-permissions',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with ccREL namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'cc:license': 'https://creativecommons.org/licenses/by/4.0/',
      'cc:morePermissions': 'https://example.com/additional-permissions',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with creativecommons namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Creative Commons namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      creativeCommons: {
        licenses: ['http://creativecommons.org/licenses/by-nc-nd/2.0/'],
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Creative Commons namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'creativeCommons:license': ['http://creativecommons.org/licenses/by-nc-nd/2.0/'],
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with thr namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Threading namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      thr: {
        total: 42,
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Threading namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'thr:total': 42,
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with wfw namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with WFW namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      wfw: {
        comment: 'https://example.com/comments/1',
        commentRss: 'https://example.com/comments/1/feed',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with WFW namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'wfw:comment': 'https://example.com/comments/1',
      'wfw:commentRss': 'https://example.com/comments/1/feed',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with pingback namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Pingback namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      pingback: {
        server: 'https://example.com/xmlrpc.php',
        target: 'https://example.net/article',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Pingback namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'pingback:server': 'https://example.com/xmlrpc.php',
      'pingback:target': 'https://example.net/article',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with trackback namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Trackback namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      trackback: {
        ping: 'https://example.com/trackback/123',
        abouts: ['https://example.net/trackback/456', 'https://example.org/trackback/789'],
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Trackback namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'trackback:ping': 'https://example.com/trackback/123',
      'trackback:about': ['https://example.net/trackback/456', 'https://example.org/trackback/789'],
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with activity namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with Activity Streams namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      activity: {
        verb: 'http://activitystrea.ms/schema/1.0/post',
        object: {
          activity: {
            objectType: 'http://activitystrea.ms/schema/1.0/blog-entry',
          },
        },
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with Activity Streams namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'activity:verb': 'http://activitystrea.ms/schema/1.0/post',
      'activity:object': {
        'activity:object-type': 'http://activitystrea.ms/schema/1.0/blog-entry',
      },
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should write activity object type on authors but not on contributors', () => {
    const value = {
      id: 'https://example.com/notice/1649',
      title: { value: 'Entry with Activity Streams people' },
      updated: new Date('2023-03-15T12:00:00Z'),
      authors: [
        {
          name: 'balleyne',
          activity: { objectType: 'http://activitystrea.ms/schema/1.0/person' },
        },
      ],
      contributors: [
        {
          name: 'jk',
          activity: { objectType: 'http://activitystrea.ms/schema/1.0/person' },
        },
      ],
    }
    const expected = {
      author: [
        {
          name: 'balleyne',
          'activity:object-type': 'http://activitystrea.ms/schema/1.0/person',
        },
      ],
      contributor: [{ name: 'jk' }],
      id: 'https://example.com/notice/1649',
      title: { '#text': 'Entry with Activity Streams people' },
      updated: '2023-03-15T12:00:00.000Z',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with yt namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with YouTube namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      yt: {
        videoId: 'dQw4w9WgXcQ',
        channelId: 'UC123456789',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with YouTube namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'yt:videoId': 'dQw4w9WgXcQ',
      'yt:channelId': 'UC123456789',
    }

    expect(generateEntry(value)).toEqual(expected)
  })

  it('should generate entry with georss namespace properties', () => {
    const value = {
      id: 'https://example.com/entry/1',
      title: { value: 'Entry with georss namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      georss: {
        point: { lat: 45.256, lng: -71.92 },
        featureName: 'Boston',
      },
    }
    const expected = {
      id: 'https://example.com/entry/1',
      title: { '#text': 'Entry with georss namespace' },
      updated: '2023-03-15T12:00:00.000Z',
      'georss:point': '45.256 -71.92',
      'georss:featureName': 'Boston',
    }

    expect(generateEntry(value)).toEqual(expected)
  })
})

describe('generateFeed', () => {
  it('should generate complete Atom feed', () => {
    const value = {
      authors: [{ name: 'John Doe', email: 'john@example.com' }],
      categories: [{ term: 'technology', label: 'Technology' }],
      contributors: [{ name: 'Jane Smith' }],
      generator: { text: 'Example Generator', version: '1.0' },
      icon: 'https://example.com/icon.png',
      id: 'https://example.com/feed',
      links: [{ href: 'https://example.com/feed.xml', rel: 'self' }],
      logo: 'https://example.com/logo.png',
      rights: { value: 'Copyright 2023' },
      subtitle: { value: 'Example feed subtitle' },
      title: { value: 'Example Feed' },
      updated: new Date('2023-03-15T12:00:00Z'),
      entries: [
        {
          id: 'https://example.com/entry/1',
          title: { value: 'Example Entry' },
          updated: new Date('2023-03-15T12:00:00Z'),
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        id: 'https://example.com/feed',
        title: { '#text': 'Example Feed' },
        updated: '2023-03-15T12:00:00.000Z',
        subtitle: { '#text': 'Example feed subtitle' },
        rights: { '#text': 'Copyright 2023' },
        icon: 'https://example.com/icon.png',
        logo: 'https://example.com/logo.png',
        author: [
          {
            name: 'John Doe',
            email: 'john@example.com',
          },
        ],
        category: [
          {
            '@term': 'technology',
            '@label': 'Technology',
          },
        ],
        contributor: [
          {
            name: 'Jane Smith',
          },
        ],
        generator: {
          '#text': 'Example Generator',
          '@version': '1.0',
        },
        link: [
          {
            '@href': 'https://example.com/feed.xml',
            '@rel': 'self',
          },
        ],
        entry: [
          {
            id: 'https://example.com/entry/1',
            title: { '#text': 'Example Entry' },
            updated: '2023-03-15T12:00:00.000Z',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with minimal required fields', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Minimal Feed' },
      updated: new Date('2023-03-15T12:00:00Z'),
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        id: 'https://example.com/feed',
        title: { '#text': 'Minimal Feed' },
        updated: '2023-03-15T12:00:00.000Z',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should handle empty arrays', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with empty arrays' },
      updated: new Date('2023-03-15T12:00:00Z'),
      authors: [],
      categories: [],
      links: [],
      entries: [],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with empty arrays' },
        updated: '2023-03-15T12:00:00.000Z',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should handle invalid date objects', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with invalid date' },
      updated: new Date('invalid-date'),
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with invalid date' },
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should filter out invalid entries', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with mixed entries' },
      updated: new Date('2023-03-15T12:00:00Z'),
      entries: [
        { id: 'https://example.com/entry/1', title: { value: 'Valid entry' } },
        {}, // Invalid entry.
        { id: 'https://example.com/entry/2', title: { value: 'Another valid entry' } },
        undefined, // Invalid entry.
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with mixed entries' },
        updated: '2023-03-15T12:00:00.000Z',
        entry: [
          { id: 'https://example.com/entry/1', title: { '#text': 'Valid entry' } },
          { id: 'https://example.com/entry/2', title: { '#text': 'Another valid entry' } },
        ],
      },
    }

    // @ts-expect-error: This is for testing purposes.
    expect(generateFeed(value)).toEqual(expected)
  })

  it('should return feed object directly when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with asNamespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dc: {
        creators: ['Jane Smith'],
        rights: ['Copyright 2023'],
      },
      sy: {
        updatePeriod: 'hourly',
        updateFrequency: 2,
      },
      entries: [
        {
          id: 'https://example.com/entry/1',
          title: { value: 'Entry 1' },
        },
      ],
    }
    const expected = {
      feed: {
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with asNamespace' },
        updated: '2023-03-15T12:00:00.000Z',
        entry: [
          {
            id: 'https://example.com/entry/1',
            title: { '#text': 'Entry 1' },
          },
        ],
      },
    }

    expect(generateFeed(value, { asNamespace: true })).toEqual(expected)
  })

  it('should include xmlns attributes and namespaces when asNamespace is false or undefined', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with namespaces' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dc: {
        creators: ['Jane Smith'],
        rights: ['Copyright 2023'],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with namespaces' },
        updated: '2023-03-15T12:00:00.000Z',
        'dc:creator': ['Jane Smith'],
        'dc:rights': ['Copyright 2023'],
      },
    }

    expect(generateFeed(value, { asNamespace: false })).toEqual(expected)
    expect(generateFeed(value)).toEqual(expected)
  })

  it('should apply prefix when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with prefix' },
      entries: [
        {
          id: 'https://example.com/entry/1',
          title: { value: 'Entry 1' },
        },
      ],
    }
    const expected = {
      feed: {
        'atom:id': 'https://example.com/feed',
        'atom:title': { '#text': 'Feed with prefix' },
        'atom:entry': [
          {
            'atom:id': 'https://example.com/entry/1',
            'atom:title': { '#text': 'Entry 1' },
          },
        ],
      },
    }

    expect(generateFeed(value, { prefix: 'atom:', asNamespace: true })).toEqual(expected)
  })

  it('should apply prefix and exclude xmlns when asNamespace is true', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with prefix and namespaces' },
      dc: {
        creators: ['Jane Smith'],
      },
    }
    const expected = {
      feed: {
        'atom:id': 'https://example.com/feed',
        'atom:title': { '#text': 'Feed with prefix and namespaces' },
      },
    }

    expect(generateFeed(value, { prefix: 'atom:', asNamespace: true })).toEqual(expected)
  })

  it('should handle object with only undefined/empty properties', () => {
    const value = {
      id: undefined,
      title: undefined,
      updated: undefined,
    }

    expect(generateFeed(value)).toBeUndefined()
  })

  it('should generate feed with only namespace properties', () => {
    const value = {
      entries: [
        {
          georss: {
            point: { lat: 40.689, lng: -74.044 },
          },
        },
      ],
      xml: {
        lang: 'en',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:georss': 'http://www.georss.org/georss',
        '@xml:lang': 'en',
        entry: [
          {
            'georss:point': '40.689 -74.044',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateFeed(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    expect(generateFeed(undefined)).toBeUndefined()
  })

  it('should generate Atom feed with dc namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with DC namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dc: {
        creators: ['John Doe'],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with DC namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'dc:creator': ['John Doe'],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with dcterms namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with DCTerms namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      dcterms: {
        created: [new Date('2023-01-01T00:00:00Z')],
        licenses: ['Creative Commons Attribution 4.0'],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:dcterms': 'http://purl.org/dc/terms/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with DCTerms namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'dcterms:created': ['2023-01-01T00:00:00.000Z'],
        'dcterms:license': ['Creative Commons Attribution 4.0'],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with sy namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with SY namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      sy: {
        updatePeriod: 'hourly',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:sy': 'http://purl.org/rss/1.0/modules/syndication/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with SY namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'sy:updatePeriod': 'hourly',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with itunes namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with iTunes namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      itunes: {
        author: 'Podcast Author',
        categories: [
          {
            text: 'Technology',
            categories: [
              {
                text: 'Tech News',
              },
            ],
          },
        ],
        explicit: false,
        type: 'episodic',
        owner: {
          name: 'Owner Name',
          email: 'owner@example.com',
        },
        image: 'https://example.com/podcast-cover.jpg',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:itunes': 'http://www.itunes.com/dtds/podcast-1.0.dtd',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with iTunes namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'itunes:image': {
          '@href': 'https://example.com/podcast-cover.jpg',
        },
        'itunes:category': [
          {
            '@text': 'Technology',
            'itunes:category': [
              {
                '@text': 'Tech News',
              },
            ],
          },
        ],
        'itunes:explicit': false,
        'itunes:author': 'Podcast Author',
        'itunes:type': 'episodic',
        'itunes:owner': {
          'itunes:name': 'Owner Name',
          'itunes:email': 'owner@example.com',
        },
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with media namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with Media namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      media: {
        title: {
          value: 'Feed Media Title',
          type: 'plain',
        },
        description: {
          value: 'Feed Media Description',
        },
        keywords: ['media', 'video', 'audio'],
        thumbnails: [
          {
            url: 'https://example.com/feed-thumb.jpg',
            width: 200,
            height: 150,
          },
        ],
        categories: [
          {
            name: 'Technology/Podcasts',
            scheme: 'http://www.itunes.com/dtds/podcast-1.0.dtd',
            label: 'Technology Podcasts',
          },
        ],
        copyright: {
          value: '2023 Media Feed Corp',
          url: 'https://example.com/copyright',
        },
        ratings: [
          {
            value: 'nonadult',
            scheme: 'urn:simple',
          },
        ],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:media': 'http://search.yahoo.com/mrss/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with Media namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'media:title': {
          '#text': 'Feed Media Title',
          '@type': 'plain',
        },
        'media:description': {
          '#text': 'Feed Media Description',
        },
        'media:keywords': 'media,video,audio',
        'media:thumbnail': [
          {
            '@url': 'https://example.com/feed-thumb.jpg',
            '@height': 150,
            '@width': 200,
          },
        ],
        'media:category': [
          {
            '#text': 'Technology/Podcasts',
            '@scheme': 'http://www.itunes.com/dtds/podcast-1.0.dtd',
            '@label': 'Technology Podcasts',
          },
        ],
        'media:copyright': {
          '#text': '2023 Media Feed Corp',
          '@url': 'https://example.com/copyright',
        },
        'media:rating': [
          {
            '#text': 'nonadult',
            '@scheme': 'urn:simple',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with googleplay namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Podcast with Google Play namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      googleplay: {
        author: 'Podcast Host',
        description: 'A great podcast about technology',
        explicit: false,
        block: false,
        email: 'podcast@example.com',
        owner: 'owner@example.com',
        image: { href: 'https://example.com/podcast.jpg' },
        categories: ['Technology', 'Science'],
        newFeedUrl: 'https://example.com/new-feed.xml',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:googleplay': 'http://www.google.com/schemas/play-podcasts/1.0',
        id: 'https://example.com/feed',
        title: { '#text': 'Podcast with Google Play namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'googleplay:author': 'Podcast Host',
        'googleplay:description': 'A great podcast about technology',
        'googleplay:explicit': 'no',
        'googleplay:block': 'no',
        'googleplay:image': { '@href': 'https://example.com/podcast.jpg' },
        'googleplay:newFeedUrl': 'https://example.com/new-feed.xml',
        'googleplay:email': 'podcast@example.com',
        'googleplay:owner': 'owner@example.com',
        'googleplay:category': [{ '@text': 'Technology' }, { '@text': 'Science' }],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with feedburner namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Burned Feed' },
      updated: new Date('2024-01-10T12:00:00Z'),
      feedburner: { info: 'examplefeed' },
      entries: [
        {
          id: 'https://example.com/1',
          title: { value: 'Entry' },
          updated: new Date('2024-01-10T12:00:00Z'),
          feedburner: { origLink: 'https://example.com/posts/original-article' },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:feedburner': 'http://rssnamespace.org/feedburner/ext/1.0',
        id: 'https://example.com/feed',
        title: { '#text': 'Burned Feed' },
        updated: '2024-01-10T12:00:00.000Z',
        'feedburner:info': { '@uri': 'examplefeed' },
        entry: [
          {
            id: 'https://example.com/1',
            title: { '#text': 'Entry' },
            updated: '2024-01-10T12:00:00.000Z',
            'feedburner:origLink': 'https://example.com/posts/original-article',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with arxiv namespace properties', () => {
    const value = {
      id: 'http://arxiv.org/api/query',
      title: { value: 'arXiv Query Results' },
      updated: new Date('2024-01-10T12:00:00Z'),
      entries: [
        {
          id: 'http://arxiv.org/abs/2403.12345v1',
          title: { value: 'Example Paper' },
          updated: new Date('2024-03-15T12:00:00Z'),
          authors: [
            {
              name: 'John Doe',
              arxiv: {
                affiliation: 'MIT',
              },
            },
          ],
          arxiv: {
            comment: '23 pages, 8 figures',
            doi: '10.1234/example',
            primaryCategory: {
              term: 'cs.LG',
              scheme: 'http://arxiv.org/schemas/atom',
              label: 'Machine Learning',
            },
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:arxiv': 'http://arxiv.org/schemas/atom',
        id: 'http://arxiv.org/api/query',
        title: { '#text': 'arXiv Query Results' },
        updated: '2024-01-10T12:00:00.000Z',
        entry: [
          {
            author: [
              {
                name: 'John Doe',
                'arxiv:affiliation': 'MIT',
              },
            ],
            id: 'http://arxiv.org/abs/2403.12345v1',
            title: { '#text': 'Example Paper' },
            updated: '2024-03-15T12:00:00.000Z',
            'arxiv:comment': '23 pages, 8 figures',
            'arxiv:doi': '10.1234/example',
            'arxiv:primary_category': {
              '@term': 'cs.LG',
              '@scheme': 'http://arxiv.org/schemas/atom',
              '@label': 'Machine Learning',
            },
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with opensearch namespace properties', () => {
    const value = {
      id: 'http://example.com/search',
      title: { value: 'Search Results' },
      updated: new Date('2024-01-10T12:00:00Z'),
      opensearch: {
        totalResults: 1000,
        startIndex: 21,
        itemsPerPage: 10,
        link: {
          href: 'http://example.com/opensearchdescription.xml',
          rel: 'search',
          type: 'application/opensearchdescription+xml',
        },
        queries: [
          {
            role: 'request',
            searchTerms: 'quantum computing',
          },
        ],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:opensearch': 'http://a9.com/-/spec/opensearch/1.1/',
        id: 'http://example.com/search',
        title: { '#text': 'Search Results' },
        updated: '2024-01-10T12:00:00.000Z',
        'opensearch:totalResults': 1000,
        'opensearch:startIndex': 21,
        'opensearch:itemsPerPage': 10,
        'opensearch:link': {
          '@href': 'http://example.com/opensearchdescription.xml',
          '@rel': 'search',
          '@type': 'application/opensearchdescription+xml',
        },
        'opensearch:Query': [
          {
            '@role': 'request',
            '@searchTerms': 'quantum computing',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with prism namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Journal of Examples' },
      updated: new Date('2024-01-10T12:00:00Z'),
      prism: {
        publicationName: 'Journal of Examples',
        issn: '1100-9233',
      },
      entries: [
        {
          id: 'https://example.com/articles/1',
          title: { value: 'Example Article' },
          updated: new Date('2024-01-10T12:00:00Z'),
          prism: {
            volume: '24',
            number: '6',
            startingPage: '975',
            endingPage: '986',
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:prism': 'http://prismstandard.org/namespaces/basic/3.0/',
        id: 'https://example.com/feed',
        title: { '#text': 'Journal of Examples' },
        updated: '2024-01-10T12:00:00.000Z',
        entry: [
          {
            id: 'https://example.com/articles/1',
            title: { '#text': 'Example Article' },
            updated: '2024-01-10T12:00:00.000Z',
            'prism:volume': '24',
            'prism:number': '6',
            'prism:startingPage': '975',
            'prism:endingPage': '986',
          },
        ],
        'prism:publicationName': 'Journal of Examples',
        'prism:issn': '1100-9233',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with ccREL namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with ccREL namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      cc: {
        license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
        morePermissions: 'https://example.com/commercial-license',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:cc': 'http://creativecommons.org/ns#',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with ccREL namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'cc:license': 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
        'cc:morePermissions': 'https://example.com/commercial-license',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with creativecommons namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with Creative Commons namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      creativeCommons: {
        licenses: ['http://creativecommons.org/licenses/by-nc-nd/2.0/'],
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:creativeCommons': 'http://backend.userland.com/creativeCommonsRssModule',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with Creative Commons namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'creativeCommons:license': ['http://creativecommons.org/licenses/by-nc-nd/2.0/'],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with app namespace properties', () => {
    const value = {
      id: 'http://example.com/blog',
      title: { value: 'My Blog' },
      updated: new Date('2024-03-15T16:00:00Z'),
      entries: [
        {
          id: 'http://example.com/blog/post/1',
          title: { value: 'Published Post' },
          updated: new Date('2024-03-15T16:00:00Z'),
          app: {
            edited: new Date('2024-03-15T14:30:00Z'),
          },
        },
        {
          id: 'http://example.com/blog/post/2',
          title: { value: 'Draft Post' },
          updated: new Date('2024-03-15T15:00:00Z'),
          app: {
            edited: new Date('2024-03-15T15:00:00Z'),
            control: {
              draft: true,
            },
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:app': 'http://www.w3.org/2007/app',
        id: 'http://example.com/blog',
        title: { '#text': 'My Blog' },
        updated: '2024-03-15T16:00:00.000Z',
        entry: [
          {
            id: 'http://example.com/blog/post/1',
            title: { '#text': 'Published Post' },
            updated: '2024-03-15T16:00:00.000Z',
            'app:edited': '2024-03-15T14:30:00.000Z',
          },
          {
            id: 'http://example.com/blog/post/2',
            title: { '#text': 'Draft Post' },
            updated: '2024-03-15T15:00:00.000Z',
            'app:edited': '2024-03-15T15:00:00.000Z',
            'app:control': {
              'app:draft': 'yes',
            },
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate feed with admin namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with Admin namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      admin: {
        errorReportsTo: 'mailto:webmaster@example.com',
        generatorAgent: 'https://example.com/generator?v=3.2',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:admin': 'http://webns.net/mvcb/',
        '@xmlns:rdf': 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with Admin namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'admin:errorReportsTo': {
          '@rdf:resource': 'mailto:webmaster@example.com',
        },
        'admin:generatorAgent': {
          '@rdf:resource': 'https://example.com/generator?v=3.2',
        },
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate feed with pingback namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with Pingback namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      pingback: {
        to: 'https://example.com/pingback-service',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:pingback': 'http://madskills.com/public/xml/rss/module/pingback/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with Pingback namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'pingback:to': 'https://example.com/pingback-service',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with activity namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with Activity Streams namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      authors: [
        {
          name: 'balleyne',
          activity: {
            objectType: 'http://activitystrea.ms/schema/1.0/person',
          },
        },
      ],
      entries: [
        {
          id: 'https://example.com/notice/114244',
          title: { value: 'New note by balleyne' },
          updated: new Date('2023-03-15T12:00:00Z'),
          activity: {
            verb: 'http://activitystrea.ms/schema/1.0/post',
            objectType: 'http://activitystrea.ms/schema/1.0/note',
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:activity': 'http://activitystrea.ms/spec/1.0/',
        author: [
          {
            name: 'balleyne',
            'activity:object-type': 'http://activitystrea.ms/schema/1.0/person',
          },
        ],
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with Activity Streams namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        entry: [
          {
            id: 'https://example.com/notice/114244',
            title: { '#text': 'New note by balleyne' },
            updated: '2023-03-15T12:00:00.000Z',
            'activity:verb': 'http://activitystrea.ms/schema/1.0/post',
            'activity:object-type': 'http://activitystrea.ms/schema/1.0/note',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with yt namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with YouTube namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      yt: {
        channelId: 'UC123456789',
        playlistId: 'PL123456789',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:yt': 'http://www.youtube.com/xml/schemas/2015',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with YouTube namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'yt:channelId': 'UC123456789',
        'yt:playlistId': 'PL123456789',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with geo namespace properties', () => {
    const value = {
      id: 'http://example.com/feed',
      title: { value: 'Locations Feed' },
      updated: new Date('2024-01-10T12:00:00Z'),
      geo: {
        lat: 37.7749,
        long: -122.4194,
      },
      entries: [
        {
          id: 'http://example.com/entry/1',
          title: { value: 'Example Place' },
          updated: new Date('2024-01-10T12:00:00Z'),
          geo: {
            lat: 37.808,
            long: -122.4177,
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:geo': 'http://www.w3.org/2003/01/geo/wgs84_pos#',
        id: 'http://example.com/feed',
        title: { '#text': 'Locations Feed' },
        updated: '2024-01-10T12:00:00.000Z',
        'geo:lat': 37.7749,
        'geo:long': -122.4194,
        entry: [
          {
            id: 'http://example.com/entry/1',
            title: { '#text': 'Example Place' },
            updated: '2024-01-10T12:00:00.000Z',
            'geo:lat': 37.808,
            'geo:long': -122.4177,
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with georss namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with georss namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      georss: {
        point: { lat: 45.256, lng: -71.92 },
        featureName: 'Boston',
      },
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xmlns:georss': 'http://www.georss.org/georss',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with georss namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        'georss:point': '45.256 -71.92',
        'georss:featureName': 'Boston',
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })

  it('should generate Atom feed with xml namespace properties', () => {
    const value = {
      id: 'https://example.com/feed',
      title: { value: 'Feed with XML namespace' },
      updated: new Date('2023-03-15T12:00:00Z'),
      xml: {
        lang: 'en',
        base: 'http://example.org/',
      },
      entries: [
        {
          id: 'https://example.com/entry/1',
          title: { value: 'Entry with XML namespace' },
          updated: new Date('2023-03-15T12:00:00Z'),
          xml: {
            lang: 'en-US',
            base: 'http://example.org/entry/1/',
          },
        },
      ],
    }
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        '@xml:lang': 'en',
        '@xml:base': 'http://example.org/',
        id: 'https://example.com/feed',
        title: { '#text': 'Feed with XML namespace' },
        updated: '2023-03-15T12:00:00.000Z',
        entry: [
          {
            id: 'https://example.com/entry/1',
            title: { '#text': 'Entry with XML namespace' },
            updated: '2023-03-15T12:00:00.000Z',
            '@xml:lang': 'en-US',
            '@xml:base': 'http://example.org/entry/1/',
          },
        ],
      },
    }

    expect(generateFeed(value)).toEqual(expected)
  })
})
