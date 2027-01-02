import { describe, expect, it } from 'bun:test'
import { detect } from './index.js'

const postFields = ['id', 'url', 'content_html', 'content_text']

describe('detect', () => {
  it('should detect valid JSON Feed with version 1.1', () => {
    const jsonFeed = {
      version: 'https://jsonfeed.org/version/1.1',
      title: 'Example Feed',
      home_page_url: 'https://example.org/',
      feed_url: 'https://example.org/feed.json',
      items: [
        {
          id: '1',
          content_text: 'Hello, world!',
          url: 'https://example.org/1',
        },
      ],
    }

    expect(detect(jsonFeed)).toBe(true)
  })

  it('should detect valid JSON Feed with version 1.0', () => {
    const jsonFeed = {
      version: 'https://jsonfeed.org/version/1',
      title: 'Example Feed',
      items: [],
    }

    expect(detect(jsonFeed)).toBe(true)
  })

  it('should detect JSON Feed without version but with typical structure', () => {
    const jsonFeed = {
      title: 'Example Feed',
      home_page_url: 'https://example.org/',
      items: [
        {
          id: '1',
          content_text: 'Hello, world!',
        },
      ],
    }

    expect(detect(jsonFeed)).toBe(true)
  })

  it.each(postFields)('should detect JSON Feed without version whose item has %s', (field) => {
    const value = {
      title: 'Example Feed',
      items: [{ [field]: 'https://example.org/1' }],
    }

    expect(detect(value)).toBe(true)
  })

  it('should detect JSON Feed without version whose item has a numeric id', () => {
    const value = {
      title: 'Example Feed',
      items: [{ id: 1 }],
    }

    expect(detect(value)).toBe(true)
  })

  it('should detect JSON Feed without version whose item keys are in another case', () => {
    const value = {
      title: 'Example Feed',
      items: [{ ID: '1' }],
    }

    expect(detect(value)).toBe(true)
  })

  it('should detect JSON Feed without version when only a later item looks like a post', () => {
    const value = {
      title: 'Example Feed',
      items: [null, { title: 'Untitled' }, { id: '2' }],
    }

    expect(detect(value)).toBe(true)
  })

  it('should return false without version when no item looks like a post', () => {
    const value = {
      title: 'Shop',
      items: [{ sku: 1 }],
    }

    expect(detect(value)).toBe(false)
  })

  it('should return false without version when items have only a title and a link', () => {
    const value = {
      title: 'Example Feed',
      items: [{ title: 'Post', link: 'https://example.org/1' }],
    }

    expect(detect(value)).toBe(false)
  })

  it('should return false without version when the item fields are empty', () => {
    const value = {
      title: 'Shop',
      items: [{ id: '', url: null }],
    }

    expect(detect(value)).toBe(false)
  })

  it('should detect JSON Feed without version when the list of items is empty', () => {
    const value = {
      title: 'Example Feed',
      items: [],
    }

    expect(detect(value)).toBe(true)
  })

  it('should return false without version when there are no items', () => {
    const value = {
      title: 'Example Feed',
      home_page_url: 'https://example.org/',
      feed_url: 'https://example.org/feed.json',
      authors: [{ name: 'John Doe' }],
    }

    expect(detect(value)).toBe(false)
  })

  it('should return false without version when there is no title', () => {
    const value = {
      items: [{ id: '1' }],
    }

    expect(detect(value)).toBe(false)
  })

  it('should return false for object with only title', () => {
    const notFeed = {
      title: 'Just a title',
    }

    expect(detect(notFeed)).toBe(false)
  })

  it('should return false for object with wrong version', () => {
    const wrongVersion = {
      version: '2.0',
      title: 'Example Feed',
      items: [],
    }

    expect(detect(wrongVersion)).toBe(false)
  })

  it('should return false for RSS-like object', () => {
    const rssLike = {
      channel: {
        title: 'RSS Title',
        link: 'https://example.org',
      },
    }

    expect(detect(rssLike)).toBe(false)
  })

  it('should return false for generic object', () => {
    const genericObj = {
      name: 'John',
      age: 30,
      city: 'New York',
    }

    expect(detect(genericObj)).toBe(false)
  })

  it('should return false for empty object', () => {
    expect(detect({})).toBe(false)
  })

  it('should return false for non-object values', () => {
    expect(detect('')).toBe(false)
    expect(detect(undefined)).toBe(false)
    expect(detect(null)).toBe(false)
    expect(detect([])).toBe(false)
    expect(detect(123)).toBe(false)
  })

  it('should detect JSON Feed from JSON string', () => {
    const json = JSON.stringify({
      version: 'https://jsonfeed.org/version/1.1',
      title: 'Example Feed',
      items: [],
    })

    expect(detect(json)).toBe(true)
  })

  it('should detect JSON Feed from JSON string without version', () => {
    const json = JSON.stringify({
      title: 'Example Feed',
      home_page_url: 'https://example.org/',
      items: [],
    })

    expect(detect(json)).toBe(true)
  })

  it('should detect JSON Feed with case-insensitive keys', () => {
    const jsonFeed = {
      VERSION: 'https://jsonfeed.org/version/1.1',
      TITLE: 'Example Feed',
      items: [],
    }

    expect(detect(jsonFeed)).toBe(true)
  })

  it('should fall back to structure checks when version is an empty string', () => {
    const jsonFeed = {
      version: '',
      title: 'Example Feed',
      items: [],
    }

    expect(detect(jsonFeed)).toBe(true)
  })

  it('should return false for whitespace-only string', () => {
    expect(detect('   \n  ')).toBe(false)
  })

  it('should return false for XML content', () => {
    const xml = '<feed xmlns="http://www.w3.org/2005/Atom"><title>Example Feed</title></feed>'

    expect(detect(xml)).toBe(false)
  })

  it('should return false for invalid JSON string', () => {
    expect(detect('{"title": "Not valid JSON')).toBe(false)
  })

  it('should return false for JSON string with non-feed structure', () => {
    const json = JSON.stringify({
      title: 'Just a title',
    })

    expect(detect(json)).toBe(false)
  })

  it('should return false for array (even if it looks like items)', () => {
    const itemsArray = [
      {
        id: '1',
        content_text: 'Hello, world!',
      },
    ]

    expect(detect(itemsArray)).toBe(false)
  })
})
