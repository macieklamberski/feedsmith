import { describe, expect, it } from 'bun:test'
import {
  generateAtomEntry,
  generateAtomFeed,
  generateMood,
  generateRssFeed,
  generateRssItem,
} from './utils.js'

describe('generateMood', () => {
  it('should generate mood with all properties', () => {
    const value = {
      value: 'happy',
      id: 12,
    }
    const expected = {
      '#text': 'happy',
      '@id': 12,
    }

    expect(generateMood(value)).toEqual(expected)
  })

  it('should generate mood with only value', () => {
    const value = {
      value: 'happy',
    }
    const expected = {
      '#text': 'happy',
    }

    expect(generateMood(value)).toEqual(expected)
  })

  it('should generate mood with only id', () => {
    const value = {
      id: 12,
    }
    const expected = {
      '@id': 12,
    }

    expect(generateMood(value)).toEqual(expected)
  })

  it('should wrap a value with special characters in CDATA', () => {
    const value = {
      value: 'very <b>happy</b> now',
    }
    const expected = {
      '#cdata': 'very <b>happy</b> now',
    }

    expect(generateMood(value)).toEqual(expected)
  })

  it('should handle empty strings', () => {
    const value = {
      value: '',
    }

    expect(generateMood(value)).toBeUndefined()
  })

  it('should handle whitespace-only strings', () => {
    const value = {
      value: '   ',
    }

    expect(generateMood(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateMood(value)).toBeUndefined()
  })

  it('should handle non-object inputs', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateMood('happy')).toBeUndefined()
    expect(generateMood(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateMood(null)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateMood([])).toBeUndefined()
  })
})

describe('generateRssFeed', () => {
  it('should generate valid feed object with all properties', () => {
    const value = {
      journal: 'example_community',
      journalId: '67890',
      journalType: 'community',
    }
    const expected = {
      'lj:journal': 'example_community',
      'lj:journalid': '67890',
      'lj:journaltype': 'community',
    }

    expect(generateRssFeed(value)).toEqual(expected)
  })

  it('should generate feed with minimal properties', () => {
    const value = {
      journal: 'example_user',
    }
    const expected = {
      'lj:journal': 'example_user',
    }

    expect(generateRssFeed(value)).toEqual(expected)
  })

  it('should handle object with only undefined properties', () => {
    const value = {
      journal: undefined,
      journalId: undefined,
      journalType: undefined,
    }

    expect(generateRssFeed(value)).toBeUndefined()
  })

  it('should wrap text with special characters in CDATA', () => {
    const value = {
      journal: 'Simon & Garfunkel',
    }
    const expected = {
      'lj:journal': { '#cdata': 'Simon & Garfunkel' },
    }

    expect(generateRssFeed(value)).toEqual(expected)
  })

  it('should handle empty strings', () => {
    const value = {
      journal: '',
    }

    expect(generateRssFeed(value)).toBeUndefined()
  })

  it('should handle whitespace-only strings', () => {
    const value = {
      journal: '   ',
    }

    expect(generateRssFeed(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateRssFeed(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssFeed('not an object')).toBeUndefined()
    expect(generateRssFeed(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssFeed(null)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssFeed([])).toBeUndefined()
  })
})

describe('generateRssItem', () => {
  it('should generate valid item object with all properties', () => {
    const value = {
      music: 'The Beatles - Hey Jude',
      mood: { value: 'cheerful', id: 12 },
      security: 'public',
      poster: 'johndoe',
      posterId: '12345',
      posterUrl: 'https://johndoe.example.com',
      posterUserpic: 'https://userpic.example.com/12345',
      replyCount: 42,
    }
    const expected = {
      'lj:music': 'The Beatles - Hey Jude',
      'lj:mood': { '#text': 'cheerful', '@id': 12 },
      'lj:security': 'public',
      'lj:poster': 'johndoe',
      'lj:posterid': '12345',
      'lj:posterurl': 'https://johndoe.example.com',
      'lj:posteruserpic': 'https://userpic.example.com/12345',
      'lj:reply-count': 42,
    }

    expect(generateRssItem(value)).toEqual(expected)
  })

  it('should generate item with minimal properties', () => {
    const value = {
      mood: { value: 'sleepy' },
    }
    const expected = {
      'lj:mood': { '#text': 'sleepy' },
    }

    expect(generateRssItem(value)).toEqual(expected)
  })

  it('should generate reply count of zero', () => {
    const value = {
      replyCount: 0,
    }
    const expected = {
      'lj:reply-count': 0,
    }

    expect(generateRssItem(value)).toEqual(expected)
  })

  it('should handle object with only undefined properties', () => {
    const value = {
      music: undefined,
      mood: undefined,
      security: undefined,
      poster: undefined,
      posterId: undefined,
      posterUrl: undefined,
      posterUserpic: undefined,
      replyCount: undefined,
    }

    expect(generateRssItem(value)).toBeUndefined()
  })

  it('should wrap text with special characters in CDATA', () => {
    const value = {
      music: 'Simon & Garfunkel',
    }
    const expected = {
      'lj:music': { '#cdata': 'Simon & Garfunkel' },
    }

    expect(generateRssItem(value)).toEqual(expected)
  })

  it('should handle empty strings', () => {
    const value = {
      music: '',
    }

    expect(generateRssItem(value)).toBeUndefined()
  })

  it('should handle whitespace-only strings', () => {
    const value = {
      music: '   ',
    }

    expect(generateRssItem(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateRssItem(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssItem('not an object')).toBeUndefined()
    expect(generateRssItem(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssItem(null)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateRssItem([])).toBeUndefined()
  })
})

describe('generateAtomFeed', () => {
  it('should generate journal attributes with all properties', () => {
    const value = {
      journal: 'example_community',
      journalId: '67890',
      journalType: 'community',
    }
    const expected = {
      'lj:journal': {
        '@userid': '67890',
        '@username': 'example_community',
        '@type': 'community',
      },
    }

    expect(generateAtomFeed(value)).toEqual(expected)
  })

  it('should generate journal attributes with minimal properties', () => {
    const value = {
      journal: 'example_user',
    }
    const expected = {
      'lj:journal': {
        '@username': 'example_user',
      },
    }

    expect(generateAtomFeed(value)).toEqual(expected)
  })

  it('should handle object with only undefined properties', () => {
    const value = {
      journal: undefined,
      journalId: undefined,
      journalType: undefined,
    }

    expect(generateAtomFeed(value)).toBeUndefined()
  })

  it('should handle empty strings', () => {
    const value = {
      journal: '',
    }

    expect(generateAtomFeed(value)).toBeUndefined()
  })

  it('should handle whitespace-only strings', () => {
    const value = {
      journal: '   ',
    }

    expect(generateAtomFeed(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateAtomFeed(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomFeed('not an object')).toBeUndefined()
    expect(generateAtomFeed(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomFeed(null)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomFeed([])).toBeUndefined()
  })
})

describe('generateAtomEntry', () => {
  it('should generate poster attributes and text elements with all properties', () => {
    const value = {
      music: 'The Beatles - Hey Jude',
      mood: { value: 'cheerful', id: 12 },
      security: 'public',
      poster: 'johndoe',
      posterId: '12345',
      posterUrl: 'https://johndoe.example.com',
      posterUserpic: 'https://userpic.example.com/12345',
      replyCount: 42,
    }
    const expected = {
      'lj:poster': {
        '@user': 'johndoe',
        '@userid': '12345',
      },
      'lj:music': 'The Beatles - Hey Jude',
      'lj:mood': { '#text': 'cheerful', '@id': 12 },
      'lj:security': 'public',
      'lj:posterurl': 'https://johndoe.example.com',
      'lj:posteruserpic': 'https://userpic.example.com/12345',
      'lj:reply-count': 42,
    }

    expect(generateAtomEntry(value)).toEqual(expected)
  })

  it('should generate poster attributes with minimal properties', () => {
    const value = {
      poster: 'johndoe',
    }
    const expected = {
      'lj:poster': {
        '@user': 'johndoe',
      },
    }

    expect(generateAtomEntry(value)).toEqual(expected)
  })

  it('should omit lj:poster when neither poster field is set', () => {
    const value = {
      mood: { value: 'sleepy' },
    }
    const expected = {
      'lj:mood': { '#text': 'sleepy' },
    }

    expect(generateAtomEntry(value)).toEqual(expected)
  })

  it('should handle object with only undefined properties', () => {
    const value = {
      music: undefined,
      mood: undefined,
      security: undefined,
      poster: undefined,
      posterId: undefined,
      posterUrl: undefined,
      posterUserpic: undefined,
      replyCount: undefined,
    }

    expect(generateAtomEntry(value)).toBeUndefined()
  })

  it('should wrap text with special characters in CDATA', () => {
    const value = {
      music: 'Simon & Garfunkel',
    }
    const expected = {
      'lj:music': { '#cdata': 'Simon & Garfunkel' },
    }

    expect(generateAtomEntry(value)).toEqual(expected)
  })

  it('should handle empty strings', () => {
    const value = {
      music: '',
    }

    expect(generateAtomEntry(value)).toBeUndefined()
  })

  it('should handle whitespace-only strings', () => {
    const value = {
      music: '   ',
    }

    expect(generateAtomEntry(value)).toBeUndefined()
  })

  it('should handle empty object', () => {
    const value = {}

    expect(generateAtomEntry(value)).toBeUndefined()
  })

  it('should handle non-object inputs gracefully', () => {
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomEntry('not an object')).toBeUndefined()
    expect(generateAtomEntry(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomEntry(null)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(generateAtomEntry([])).toBeUndefined()
  })
})
