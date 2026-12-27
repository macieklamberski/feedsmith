import { describe, expect, it } from 'bun:test'
import {
  parseAlternateEnclosure,
  parseBlock,
  parseChapters,
  parseChat,
  parseContentLink,
  parseEpisode,
  parseFunding,
  parseImage,
  parseImages,
  parseIntegrity,
  parseLicense,
  parseLiveItem,
  parseLocation,
  parseLocked,
  parsePerson,
  parsePodping,
  parsePodroll,
  parsePublisher,
  parseRemoteItem,
  parseSeason,
  parseSocialInteract,
  parseSoundbite,
  parseSource,
  parseTrailer,
  parseTranscript,
  parseTxt,
  parseUpdateFrequency,
  parseValue,
  parseValueRecipient,
  parseValueTimeSplit,
  retrieveFeed,
  retrieveImages,
  retrieveItem,
} from './utils.js'

describe('parseTranscript', () => {
  it('should parse complete transcript object', () => {
    const value = {
      '@url': 'https://example.com/podcast/episode1/transcript.json',
      '@type': 'application/json',
      '@language': 'en',
      '@rel': 'captions',
    }
    const expected = {
      url: 'https://example.com/podcast/episode1/transcript.json',
      type: 'application/json',
      language: 'en',
      rel: 'captions',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should parse transcript with only required fields', () => {
    const value = {
      '@url': 'https://example.com/podcast/episode1/transcript.vtt',
      '@type': 'text/vtt',
    }
    const expected = {
      url: 'https://example.com/podcast/episode1/transcript.vtt',
      type: 'text/vtt',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@url': 'https://example.com/transcript.srt',
      '@type': 123,
      '@language': true,
    }
    const expected = {
      url: 'https://example.com/transcript.srt',
      type: '123',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@url': 'https://example.com/transcript.json',
      '@type': 'application/json',
      '@invalid': 'property',
    }
    const expected = {
      url: 'https://example.com/transcript.json',
      type: 'application/json',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should handle partial objects (missing url)', () => {
    const value = {
      '@type': 'text/vtt',
      '@language': 'es',
    }
    const expected = {
      type: 'text/vtt',
      language: 'es',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@url': 'https://example.com/transcript.vtt',
      '@language': 'fr',
    }
    const expected = {
      url: 'https://example.com/transcript.vtt',
      language: 'fr',
    }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseTranscript(value)).toBeUndefined()
  })

  it('should return undefined for objects with unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseTranscript(value)).toBeUndefined()
  })

  it('should parse url from text', () => {
    const value = 'https://example.com/transcript.srt'
    const expected = { url: 'https://example.com/transcript.srt' }

    expect(parseTranscript(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseTranscript('not an object')).toBeUndefined()
    expect(parseTranscript(undefined)).toBeUndefined()
    expect(parseTranscript(null)).toBeUndefined()
    expect(parseTranscript([])).toBeUndefined()
  })
})

describe('parseLocked', () => {
  it('should parse complete locked object', () => {
    const value = {
      '#text': 'yes',
      '@owner': 'Example Podcast Network',
    }
    const expected = {
      value: true,
      owner: 'Example Podcast Network',
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should parse locked object with only required value field (as object)', () => {
    const value = {
      '#text': 'no',
    }
    const expected = {
      value: false,
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should parse locked object with only required value field (as string)', () => {
    const value = 'no'
    const expected = {
      value: false,
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 'true',
      '@owner': '123',
    }
    const expected = {
      value: true,
      owner: '123',
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'yes',
      '@owner': 'Example Podcast Network',
      '@invalid': 'property',
    }
    const expected = {
      value: true,
      owner: 'Example Podcast Network',
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should handle partial objects (missing value)', () => {
    const value = {
      '@owner': 'Example Podcast Network',
    }
    const expected = {
      owner: 'Example Podcast Network',
    }

    expect(parseLocked(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseLocked(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseLocked(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLocked(undefined)).toBeUndefined()
    expect(parseLocked(null)).toBeUndefined()
    expect(parseLocked([])).toBeUndefined()
  })
})

describe('parseFunding', () => {
  it('should parse complete funding object', () => {
    const value = {
      '@url': 'https://example.com/donate',
      '#text': 'Support our podcast',
    }
    const expected = {
      url: 'https://example.com/donate',
      display: 'Support our podcast',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should parse funding object with only required url field', () => {
    const value = {
      '@url': 'https://example.com/donate',
    }
    const expected = {
      url: 'https://example.com/donate',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '@url': 123,
      '#text': 456,
    }
    const expected = {
      url: '123',
      display: '456',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should not include boolean values', () => {
    const value = {
      '@url': 'https://example.com/donate',
      '#text': true,
    }
    const expected = {
      url: 'https://example.com/donate',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@url': 'https://example.com/donate',
      '#text': 'Support our podcast',
      '@invalid': 'property',
    }
    const expected = {
      url: 'https://example.com/donate',
      display: 'Support our podcast',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should handle partial objects (missing url)', () => {
    const value = {
      '#text': 'Support our podcast',
    }
    const expected = {
      display: 'Support our podcast',
    }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseFunding(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseFunding(value)).toBeUndefined()
  })

  it('should parse url from text', () => {
    const value = 'https://example.com/donate'
    const expected = { url: 'https://example.com/donate' }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should keep a caption out of the url when url is empty', () => {
    const value = {
      '#text': 'Support us!',
      '@url': '',
    }
    const expected = { display: 'Support us!' }

    expect(parseFunding(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseFunding('not an object')).toBeUndefined()
    expect(parseFunding(undefined)).toBeUndefined()
    expect(parseFunding(null)).toBeUndefined()
    expect(parseFunding([])).toBeUndefined()
  })
})

describe('parseChapters', () => {
  it('should parse complete chapters object', () => {
    const value = {
      '@url': 'https://example.com/episode1/chapters.json',
      '@type': 'application/json',
    }
    const expected = {
      url: 'https://example.com/episode1/chapters.json',
      type: 'application/json',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '@url': 123,
      '@type': 456,
    }
    const expected = {
      url: '123',
      type: '456',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@url': 'https://example.com/chapters.json',
      '@type': 'application/json',
      '@invalid': 'property',
    }
    const expected = {
      url: 'https://example.com/chapters.json',
      type: 'application/json',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should handle partial objects (missing url)', () => {
    const value = {
      '@type': 'application/json',
    }
    const expected = {
      type: 'application/json',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@url': 'https://example.com/chapters.json',
    }
    const expected = {
      url: 'https://example.com/chapters.json',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should fall back to href when url is missing', () => {
    const value = {
      '@href': 'https://example.com/episode/chapters.json',
      '@type': 'application/json+chapters',
    }
    const expected = {
      url: 'https://example.com/episode/chapters.json',
      type: 'application/json+chapters',
    }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should prioritize url over href', () => {
    const value = {
      '@url': 'https://example.com/url.json',
      '@href': 'https://example.com/href.json',
    }
    const expected = { url: 'https://example.com/url.json' }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should fall back to href when url is empty', () => {
    const value = {
      '@url': '',
      '@href': 'https://example.com/chapters.json',
    }
    const expected = { url: 'https://example.com/chapters.json' }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseChapters(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseChapters(value)).toBeUndefined()
  })

  it('should parse url from text', () => {
    const value = 'https://example.com/chapters.json'
    const expected = { url: 'https://example.com/chapters.json' }

    expect(parseChapters(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseChapters('not an object')).toBeUndefined()
    expect(parseChapters(undefined)).toBeUndefined()
    expect(parseChapters(null)).toBeUndefined()
    expect(parseChapters([])).toBeUndefined()
  })
})

describe('parseSoundbite', () => {
  it('should parse complete soundbite object', () => {
    const value = {
      '@starttime': 60,
      '@duration': 30,
      '#text': 'This is a great quote',
    }
    const expected = {
      startTime: 60,
      duration: 30,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should parse soundbite with only required fields', () => {
    const value = {
      '@starttime': 60,
      '@duration': 30,
    }
    const expected = {
      startTime: 60,
      duration: 30,
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle string values that can be coerced to numbers', () => {
    const value = {
      '@starttime': '60',
      '@duration': '30',
      '#text': 'This is a great quote',
    }
    const expected = {
      startTime: 60,
      duration: 30,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle decimal values', () => {
    const value = {
      '@starttime': 60.5,
      '@duration': 30.25,
      '#text': 'This is a great quote',
    }
    const expected = {
      startTime: 60.5,
      duration: 30.25,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@starttime': '60.5',
      '@duration': '30.25',
      '#text': 123,
    }
    const expected = {
      startTime: 60.5,
      duration: 30.25,
      display: '123',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@starttime': 60,
      '@duration': 30,
      '#text': 'This is a great quote',
      '@invalid': 'property',
    }
    const expected = {
      startTime: 60,
      duration: 30,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle partial objects (missing startTime)', () => {
    const value = {
      '@duration': 30,
      '#text': 'This is a great quote',
    }
    const expected = {
      duration: 30,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle partial objects (missing duration)', () => {
    const value = {
      '@starttime': 60,
      '#text': 'This is a great quote',
    }
    const expected = {
      startTime: 60,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle partial objects (invalid startTime)', () => {
    const value = {
      '@starttime': 'not a number',
      '@duration': 30,
      '#text': 'This is a great quote',
    }
    const expected = {
      duration: 30,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should handle partial objects (invalid duration)', () => {
    const value = {
      '@starttime': 60,
      '@duration': 'not a number',
      '#text': 'This is a great quote',
    }
    const expected = {
      startTime: 60,
      display: 'This is a great quote',
    }

    expect(parseSoundbite(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseSoundbite(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseSoundbite(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseSoundbite('not an object')).toBeUndefined()
    expect(parseSoundbite(undefined)).toBeUndefined()
    expect(parseSoundbite(null)).toBeUndefined()
    expect(parseSoundbite([])).toBeUndefined()
  })
})

describe('parsePerson', () => {
  it('should parse complete person object', () => {
    const value = {
      '#text': 'John Doe',
      '@role': 'host',
      '@group': 'main',
      '@img': 'https://example.com/johndoe.jpg',
      '@href': 'https://example.com/johndoe',
    }
    const expected = {
      display: 'John Doe',
      role: 'host',
      group: 'main',
      img: 'https://example.com/johndoe.jpg',
      href: 'https://example.com/johndoe',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should parse person with only required display field (as object)', () => {
    const value = {
      '#text': 'John Doe',
    }
    const expected = {
      display: 'John Doe',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should parse person with only required display field (as string)', () => {
    const value = 'John Doe'
    const expected = {
      display: 'John Doe',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '#text': 123,
      '@role': 456,
    }
    const expected = {
      display: '123',
      role: '456',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'John Doe',
      '@role': 'host',
      '@invalid': 'property',
    }
    const expected = {
      display: 'John Doe',
      role: 'host',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should handle partial objects (missing display)', () => {
    const value = {
      '@role': 'host',
      '@group': 'main',
    }
    const expected = {
      role: 'host',
      group: 'main',
    }

    expect(parsePerson(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parsePerson(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parsePerson(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePerson(undefined)).toBeUndefined()
    expect(parsePerson(null)).toBeUndefined()
    expect(parsePerson([])).toBeUndefined()
  })
})

describe('parseLocation', () => {
  it('should parse complete location object', () => {
    const value = {
      '#text': 'San Francisco, CA',
      '@rel': 'subject',
      '@geo': '37.7749,-122.4194',
      '@osm': 'R61317',
      '@country': 'US',
    }
    const expected = {
      display: 'San Francisco, CA',
      rel: 'subject',
      geo: '37.7749,-122.4194',
      osm: 'R61317',
      country: 'US',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should parse location with only required display field (as object)', () => {
    const value = {
      '#text': 'San Francisco, CA',
    }
    const expected = {
      display: 'San Francisco, CA',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should parse location with only required display field (as string)', () => {
    const value = 'San Francisco, CA'
    const expected = {
      display: 'San Francisco, CA',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should handle location with geo coordinates', () => {
    const value = {
      '#text': 'San Francisco, CA',
      '@geo': '37.7749,-122.4194',
    }
    const expected = {
      display: 'San Francisco, CA',
      geo: '37.7749,-122.4194',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should handle location with OSM identifier', () => {
    const value = {
      '#text': 'San Francisco, CA',
      '@osm': 'R61317',
    }
    const expected = {
      display: 'San Francisco, CA',
      osm: 'R61317',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '#text': 123,
      '@geo': 456,
    }
    const expected = {
      display: '123',
      geo: '456',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'San Francisco, CA',
      '@geo': '37.7749,-122.4194',
      '@invalid': 'property',
    }
    const expected = {
      display: 'San Francisco, CA',
      geo: '37.7749,-122.4194',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should handle partial objects (missing display)', () => {
    const value = {
      '@geo': '37.7749,-122.4194',
      '@osm': 'R61317',
    }
    const expected = {
      geo: '37.7749,-122.4194',
      osm: 'R61317',
    }

    expect(parseLocation(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseLocation(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseLocation(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLocation(undefined)).toBeUndefined()
    expect(parseLocation(null)).toBeUndefined()
    expect(parseLocation([])).toBeUndefined()
  })
})

describe('parseSeason', () => {
  it('should parse complete season object', () => {
    const value = {
      '#text': 2,
      '@name': 'Second Season',
    }
    const expected = {
      number: 2,
      name: 'Second Season',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should parse season with only required number field (as object)', () => {
    const value = {
      '#text': 3,
    }
    const expected = {
      number: 3,
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should parse season with only required number field (as string)', () => {
    const value = '3'
    const expected = {
      number: 3,
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should parse season with only required number field (as number)', () => {
    const value = 3
    const expected = {
      number: 3,
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should handle string values that can be coerced to numbers', () => {
    const value = {
      '#text': '4',
      '@name': 'Fourth Season',
    }
    const expected = {
      number: 4,
      name: 'Fourth Season',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': '5',
      '@name': 123,
    }
    const expected = {
      number: 5,
      name: '123',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 6,
      '@name': 'Sixth Season',
      '@invalid': 'property',
    }
    const expected = {
      number: 6,
      name: 'Sixth Season',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should handle partial objects (invalid number)', () => {
    const value = {
      '#text': 'not a number',
      '@name': 'Invalid Season',
    }
    const expected = {
      name: 'Invalid Season',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should return undefined if number cannot be parsed (as string)', () => {
    const value = 'not a number'

    expect(parseSeason(value)).toBeUndefined()
  })

  it('should handle partial objects (missing number)', () => {
    const value = {
      '@name': 'Missing Number Season',
    }
    const expected = {
      name: 'Missing Number Season',
    }

    expect(parseSeason(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseSeason(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseSeason(value)).toBeUndefined()
  })

  it('should return undefined for not supported input', () => {
    expect(parseSeason(undefined)).toBeUndefined()
    expect(parseSeason(null)).toBeUndefined()
    expect(parseSeason([])).toBeUndefined()
  })
})

describe('parseEpisode', () => {
  it('should parse complete episode object', () => {
    const value = {
      '#text': 42,
      '@display': 'The Answer to Everything',
    }
    const expected = {
      number: 42,
      display: 'The Answer to Everything',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should parse episode with only required number field (as object)', () => {
    const value = {
      '#text': 42,
    }
    const expected = {
      number: 42,
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should parse episode with only required number field (as string)', () => {
    const value = '42'
    const expected = {
      number: 42,
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should parse episode with only required number field (as number)', () => {
    const value = 42
    const expected = {
      number: 42,
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should handle string values that can be coerced to numbers', () => {
    const value = {
      '#text': '42',
      '@display': 'The Answer to Everything',
    }
    const expected = {
      number: 42,
      display: 'The Answer to Everything',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 42,
      '@display': 123,
    }
    const expected = {
      number: 42,
      display: '123',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 42,
      '@display': 'The Answer to Everything',
      '@invalid': 'property',
    }
    const expected = {
      number: 42,
      display: 'The Answer to Everything',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should handle partial objects (missing number)', () => {
    const value = {
      '@display': 'Missing Number Episode',
    }
    const expected = {
      display: 'Missing Number Episode',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should handle partial objects (invalid number)', () => {
    const value = {
      '#text': 'not a number',
      '@display': 'Invalid Episode',
    }
    const expected = {
      display: 'Invalid Episode',
    }

    expect(parseEpisode(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseEpisode(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseEpisode(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseEpisode(undefined)).toBeUndefined()
    expect(parseEpisode(null)).toBeUndefined()
    expect(parseEpisode([])).toBeUndefined()
  })
})

describe('parseTrailer', () => {
  it('should parse complete trailer object', () => {
    const value = {
      '#text': 'Season 2 Trailer',
      '@url': 'https://example.com/trailer.mp3',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
      '@length': 12345678,
      '@type': 'audio/mpeg',
      '@season': 2,
    }
    const expected = {
      display: 'Season 2 Trailer',
      url: 'https://example.com/trailer.mp3',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
      length: 12345678,
      type: 'audio/mpeg',
      season: 2,
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should parse trailer with only required fields', () => {
    const value = {
      '#text': 'Season 2 Trailer',
      '@url': 'https://example.com/trailer.mp3',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
    }
    const expected = {
      display: 'Season 2 Trailer',
      url: 'https://example.com/trailer.mp3',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 123,
      '@url': 'https://example.com/trailer.mp3',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
      '@length': '12345678',
      '@season': '2',
    }
    const expected = {
      display: '123',
      url: 'https://example.com/trailer.mp3',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
      length: 12345678,
      season: 2,
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'Season 2 Trailer',
      '@url': 'https://example.com/trailer.mp3',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
      '@invalid': 'property',
    }
    const expected = {
      display: 'Season 2 Trailer',
      url: 'https://example.com/trailer.mp3',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should handle partial objects (missing text)', () => {
    const value = {
      '@url': 'https://example.com/trailer.mp3',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
    }
    const expected = {
      url: 'https://example.com/trailer.mp3',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should handle partial objects (missing url)', () => {
    const value = {
      '#text': 'Season 2 Trailer',
      '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
    }
    const expected = {
      display: 'Season 2 Trailer',
      pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should handle partial objects (missing pubdate)', () => {
    const value = {
      '#text': 'Season 2 Trailer',
      '@url': 'https://example.com/trailer.mp3',
    }
    const expected = {
      display: 'Season 2 Trailer',
      url: 'https://example.com/trailer.mp3',
    }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseTrailer(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseTrailer(value)).toBeUndefined()
  })

  it('should parse url from text', () => {
    const value = 'https://example.com/trailer.mp3'
    const expected = { url: 'https://example.com/trailer.mp3' }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should keep a caption out of the url', () => {
    const value = {
      '#text': 'Read more',
      '@url': '',
    }
    const expected = { display: 'Read more' }

    expect(parseTrailer(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseTrailer('not an object')).toBeUndefined()
    expect(parseTrailer(undefined)).toBeUndefined()
    expect(parseTrailer(null)).toBeUndefined()
    expect(parseTrailer([])).toBeUndefined()
  })

  it.todo('should parse pubDate with custom parseDateFn', () => {
    // Pass options.parseDateFn that converts the RFC 822 string into a Date instance.
    // Expected: pubDate equals the value returned by parseDateFn instead of the raw string.
  })
})

describe('parseLicense', () => {
  it('should parse complete license object', () => {
    const value = {
      '#text': 'Creative Commons Attribution 4.0',
      '@url': 'https://creativecommons.org/licenses/by/4.0/',
    }
    const expected = {
      display: 'Creative Commons Attribution 4.0',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should parse license with only required display field (as object)', () => {
    const value = {
      '#text': 'All Rights Reserved',
    }
    const expected = {
      display: 'All Rights Reserved',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should parse license with only required display field (as string)', () => {
    const value = 'All Rights Reserved'
    const expected = {
      display: 'All Rights Reserved',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 123,
      '@url': 456,
    }
    const expected = {
      display: '123',
      url: '456',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'Creative Commons Attribution 4.0',
      '@url': 'https://creativecommons.org/licenses/by/4.0/',
      '@invalid': 'property',
    }
    const expected = {
      display: 'Creative Commons Attribution 4.0',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should handle partial objects (missing display)', () => {
    const value = {
      '@url': 'https://creativecommons.org/licenses/by/4.0/',
    }
    const expected = {
      url: 'https://creativecommons.org/licenses/by/4.0/',
    }

    expect(parseLicense(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseLicense(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseLicense(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLicense(undefined)).toBeUndefined()
    expect(parseLicense(null)).toBeUndefined()
    expect(parseLicense([])).toBeUndefined()
  })
})

describe('parseAlternateEnclosure', () => {
  const expectedFull = {
    type: 'audio/mpeg',
    length: 12345678,
    bitrate: 128000,
    height: 0,
    lang: 'en',
    title: 'MP3 Audio',
    rel: 'enclosure',
    codecs: 'mp3',
    default: true,
    sources: [{ uri: 'https://example.com/episode.mp3', contentType: 'audio/mpeg' }],
    integrity: {
      type: 'sha256',
      value: '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    },
  }

  it('should parse complete alternateEnclosure object', () => {
    const value = {
      '@type': 'audio/mpeg',
      '@length': 12345678,
      '@bitrate': 128000,
      '@height': 0,
      '@lang': 'en',
      '@title': 'MP3 Audio',
      '@rel': 'enclosure',
      '@codecs': 'mp3',
      '@default': 'true',
      'podcast:source': [
        { '@uri': 'https://example.com/episode.mp3', '@contenttype': 'audio/mpeg' },
      ],
      'podcast:integrity': {
        '@type': 'sha256',
        '@value': '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
      },
    }

    expect(parseAlternateEnclosure(value)).toEqual(expectedFull)
  })

  it('should parse complete alternateEnclosure object (with array of values)', () => {
    const value = {
      '@type': 'audio/mpeg',
      '@length': 12345678,
      '@bitrate': 128000,
      '@height': 0,
      '@lang': 'en',
      '@title': 'MP3 Audio',
      '@rel': 'enclosure',
      '@codecs': 'mp3',
      '@default': 'true',
      'podcast:source': [
        { '@uri': 'https://example.com/episode.mp3', '@contenttype': 'audio/mpeg' },
      ],
      'podcast:integrity': [
        {
          '@type': 'sha256',
          '@value': '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
        },
      ],
    }

    expect(parseAlternateEnclosure(value)).toEqual(expectedFull)
  })

  it('should parse alternateEnclosure with only required type field', () => {
    const value = {
      '@type': 'audio/mpeg',
    }
    const expected = {
      type: 'audio/mpeg',
    }

    expect(parseAlternateEnclosure(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@type': 123,
      '@length': '12345678',
      '@bitrate': '128000',
    }
    const expected = {
      type: '123',
      length: 12345678,
      bitrate: 128000,
    }

    expect(parseAlternateEnclosure(value)).toEqual(expected)
  })

  it('should handle boolean conversion', () => {
    const value = {
      '@type': 'audio/mpeg',
      '@default': 'true',
    }
    const expected = {
      type: 'audio/mpeg',
      default: true,
    }

    expect(parseAlternateEnclosure(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@type': 'audio/mpeg',
      '@length': 12345678,
      '@invalid': 'property',
    }
    const expected = {
      type: 'audio/mpeg',
      length: 12345678,
    }

    expect(parseAlternateEnclosure(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@length': 12345678,
      '@bitrate': 128000,
    }
    const expected = {
      length: 12345678,
      bitrate: 128000,
    }

    expect(parseAlternateEnclosure(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseAlternateEnclosure(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseAlternateEnclosure(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseAlternateEnclosure('not an object')).toBeUndefined()
    expect(parseAlternateEnclosure(undefined)).toBeUndefined()
    expect(parseAlternateEnclosure(null)).toBeUndefined()
    expect(parseAlternateEnclosure([])).toBeUndefined()
  })
})

describe('parseSource', () => {
  it('should parse complete source object', () => {
    const value = {
      '@uri': 'https://example.com/episode.mp3',
      '@contenttype': 'audio/mpeg',
    }
    const expected = {
      uri: 'https://example.com/episode.mp3',
      contentType: 'audio/mpeg',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should parse source with only required uri field', () => {
    const value = {
      '@uri': 'https://example.com/episode.mp3',
    }
    const expected = {
      uri: 'https://example.com/episode.mp3',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@uri': 123,
      '@contenttype': 456,
    }
    const expected = {
      uri: '123',
      contentType: '456',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@uri': 'https://example.com/episode.mp3',
      '@contenttype': 'audio/mpeg',
      '@invalid': 'property',
    }
    const expected = {
      uri: 'https://example.com/episode.mp3',
      contentType: 'audio/mpeg',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle partial objects (missing uri)', () => {
    const value = {
      '@contenttype': 'audio/mpeg',
    }
    const expected = {
      contentType: 'audio/mpeg',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseSource(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseSource(value)).toBeUndefined()
  })

  it('should parse uri from text', () => {
    const value = 'ipfs://QmdwGqd3d2gFPGeJNLLCshdiPert45fMu84552Y4XHTy4y'
    const expected = { uri: 'ipfs://QmdwGqd3d2gFPGeJNLLCshdiPert45fMu84552Y4XHTy4y' }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseSource(undefined)).toBeUndefined()
    expect(parseSource(null)).toBeUndefined()
    expect(parseSource([])).toBeUndefined()
  })
})

describe('parseIntegrity', () => {
  it('should parse complete integrity object', () => {
    const value = {
      '@type': 'sha256',
      '@value': '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    }
    const expected = {
      type: 'sha256',
      value: '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@type': 123,
      '@value': 456,
    }
    const expected = {
      type: '123',
      value: '456',
    }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@type': 'sha256',
      '@value': '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
      '@invalid': 'property',
    }
    const expected = {
      type: 'sha256',
      value: '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@value': '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    }
    const expected = {
      value: '7694f4a66316e53c8cdd9d79c6d6e5152528a9d2de82758bc08b0025a253ac20',
    }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should handle partial objects (missing value)', () => {
    const value = {
      '@type': 'sha256',
    }
    const expected = {
      type: 'sha256',
    }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseIntegrity(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseIntegrity(value)).toBeUndefined()
  })

  it('should parse value from text', () => {
    const value = 'sha384-oqVuAfXRKap7fdgcCY5uykM6'
    const expected = { value: 'sha384-oqVuAfXRKap7fdgcCY5uykM6' }

    expect(parseIntegrity(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseIntegrity(undefined)).toBeUndefined()
    expect(parseIntegrity(null)).toBeUndefined()
    expect(parseIntegrity([])).toBeUndefined()
  })
})

describe('parseValue', () => {
  it('should parse complete value object', () => {
    const value = {
      '@type': 'lightning',
      '@method': 'keysend',
      '@suggested': 0.00000005,
      'podcast:valuerecipient': [
        {
          '@type': 'node',
          '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
          '@split': 90,
          '@name': 'Podcast Host',
        },
      ],
      'podcast:valuetimesplit': [
        {
          '@starttime': 60,
          '@duration': 120,
          'podcast:valuerecipient': {
            '@type': 'node',
            '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
            '@split': 100,
          },
        },
      ],
    }
    const expected = {
      type: 'lightning',
      method: 'keysend',
      suggested: 0.00000005,
      valueRecipients: [
        {
          type: 'node',
          address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
          split: 90,
          name: 'Podcast Host',
        },
      ],
      valueTimeSplits: [
        {
          startTime: 60,
          duration: 120,
          valueRecipients: [
            {
              type: 'node',
              address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
              split: 100,
            },
          ],
        },
      ],
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should parse value with only required fields', () => {
    const value = {
      '@type': 'lightning',
      '@method': 'keysend',
    }
    const expected = {
      type: 'lightning',
      method: 'keysend',
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@type': 123,
      '@method': 456,
      '@suggested': '0.00000005',
    }
    const expected = {
      type: '123',
      method: '456',
      suggested: 0.00000005,
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@type': 'lightning',
      '@method': 'keysend',
      '@invalid': 'property',
    }
    const expected = {
      type: 'lightning',
      method: 'keysend',
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@method': 'keysend',
      '@suggested': 0.00000005,
    }
    const expected = {
      method: 'keysend',
      suggested: 0.00000005,
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should handle partial objects (missing method)', () => {
    const value = {
      '@type': 'lightning',
      '@suggested': 0.00000005,
    }
    const expected = {
      type: 'lightning',
      suggested: 0.00000005,
    }

    expect(parseValue(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseValue(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseValue(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseValue('not an object')).toBeUndefined()
    expect(parseValue(undefined)).toBeUndefined()
    expect(parseValue(null)).toBeUndefined()
    expect(parseValue([])).toBeUndefined()
  })
})

describe('parseValueRecipient', () => {
  it('should parse complete valueRecipient object', () => {
    const value = {
      '@name': 'Podcast Host',
      '@customkey': 'customKeyName',
      '@customvalue': 'customKeyValue',
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 90,
      '@fee': true,
    }
    const expected = {
      name: 'Podcast Host',
      customKey: 'customKeyName',
      customValue: 'customKeyValue',
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      split: 90,
      fee: true,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should parse valueRecipient with only required fields', () => {
    const value = {
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 90,
    }
    const expected = {
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      split: 90,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@name': 123,
      '@type': 456,
      '@address': 789,
      '@split': '90',
    }
    const expected = {
      name: '123',
      type: '456',
      address: '789',
      split: 90,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle boolean values', () => {
    const value = {
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 90,
      '@fee': 'true',
    }
    const expected = {
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      split: 90,
      fee: true,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 90,
      '@invalid': 'property',
    }
    const expected = {
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      split: 90,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle partial objects (missing type)', () => {
    const value = {
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 90,
    }
    const expected = {
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      split: 90,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle partial objects (missing address)', () => {
    const value = {
      '@type': 'node',
      '@split': 90,
    }
    const expected = {
      type: 'node',
      split: 90,
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle partial objects (missing split)', () => {
    const value = {
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
    }
    const expected = {
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should handle partial objects (invalid split)', () => {
    const value = {
      '@type': 'node',
      '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
      '@split': 'not a number',
    }
    const expected = {
      type: 'node',
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseValueRecipient(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseValueRecipient(value)).toBeUndefined()
  })

  it('should parse address from text', () => {
    const value = '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52'
    const expected = {
      address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
    }

    expect(parseValueRecipient(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseValueRecipient(undefined)).toBeUndefined()
    expect(parseValueRecipient(null)).toBeUndefined()
    expect(parseValueRecipient([])).toBeUndefined()
  })
})

describe('parseImage', () => {
  it('should parse a complete image object with all properties', () => {
    const value = {
      '@href': 'https://example.com/image.jpg',
      '@alt': 'Example Image',
      '@aspect-ratio': '16/9',
      '@width': 1200,
      '@height': 630,
      '@type': 'image/jpeg',
      '@purpose': 'social',
    }
    const expected = {
      href: 'https://example.com/image.jpg',
      alt: 'Example Image',
      aspectRatio: '16/9',
      width: 1200,
      height: 630,
      type: 'image/jpeg',
      purpose: 'social',
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should parse image with only required href', () => {
    const value = {
      '@href': 'https://example.com/image.jpg',
    }
    const expected = {
      href: 'https://example.com/image.jpg',
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should handle coercible number values for width/height', () => {
    const value = {
      '@href': 'https://example.com/image.jpg',
      '@width': '1200',
      '@height': '630',
    }
    const expected = {
      href: 'https://example.com/image.jpg',
      width: 1200,
      height: 630,
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should parse image even if href is missing', () => {
    const value = {
      '@alt': 'Image without href',
    }
    const expected = {
      alt: 'Image without href',
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseImage(value)).toBeUndefined()
  })

  it('should parse href from text', () => {
    const value = 'https://example.com/image.jpg'
    const expected = { href: 'https://example.com/image.jpg' }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should return undefined for non-object input', () => {
    expect(parseImage('not an object')).toBeUndefined()
    expect(parseImage(undefined)).toBeUndefined()
  })
})

describe('parseImages', () => {
  it('should parse srcset with width descriptors', () => {
    const value = {
      '@srcset': 'https://example.com/image-600.jpg 600w, https://example.com/image-1200.jpg 1200w',
    }
    const expected = [
      {
        href: 'https://example.com/image-600.jpg',
        width: 600,
      },
      {
        href: 'https://example.com/image-1200.jpg',
        width: 1200,
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should parse srcset with multiple images and various widths', () => {
    const value = {
      '@srcset':
        'https://example.com/image-400.jpg 400w, https://example.com/image-800.jpg 800w, https://example.com/image-1600.jpg 1600w',
    }
    const expected = [
      {
        href: 'https://example.com/image-400.jpg',
        width: 400,
      },
      {
        href: 'https://example.com/image-800.jpg',
        width: 800,
      },
      {
        href: 'https://example.com/image-1600.jpg',
        width: 1600,
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should parse srcset without width descriptors', () => {
    const value = {
      '@srcset': 'https://example.com/image1.jpg, https://example.com/image2.jpg',
    }
    const expected = [
      {
        href: 'https://example.com/image1.jpg',
      },
      {
        href: 'https://example.com/image2.jpg',
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should handle srcset with extra whitespace', () => {
    const value = {
      '@srcset':
        '  https://example.com/image1.jpg  600w  ,  https://example.com/image2.jpg  1200w  ',
    }
    const expected = [
      {
        href: 'https://example.com/image1.jpg',
        width: 600,
      },
      {
        href: 'https://example.com/image2.jpg',
        width: 1200,
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should handle srcset with single image', () => {
    const value = {
      '@srcset': 'https://example.com/image.jpg 1200w',
    }
    const expected = [
      {
        href: 'https://example.com/image.jpg',
        width: 1200,
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should handle invalid width descriptors by omitting width', () => {
    const value = {
      '@srcset': 'https://example.com/image1.jpg invalidw, https://example.com/image2.jpg 1200w',
    }
    const expected = [
      {
        href: 'https://example.com/image1.jpg',
      },
      {
        href: 'https://example.com/image2.jpg',
        width: 1200,
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should handle non-numeric width descriptors', () => {
    const value = {
      '@srcset': 'https://example.com/image.jpg abcw',
    }
    const expected = [
      {
        href: 'https://example.com/image.jpg',
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should handle coercible number srcset', () => {
    const value = {
      '@srcset': 123,
    }
    const expected = [
      {
        href: '123',
      },
    ]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should return undefined if srcset is missing', () => {
    const value = {
      '@other': 'property',
    }

    expect(parseImages(value)).toBeUndefined()
  })

  it('should return undefined for empty srcset', () => {
    const value = {
      '@srcset': '',
    }

    expect(parseImages(value)).toBeUndefined()
  })

  it('should return undefined for whitespace-only srcset', () => {
    const value = {
      '@srcset': '   ',
    }

    expect(parseImages(value)).toBeUndefined()
  })

  it('should return undefined for empty object', () => {
    const value = {}

    expect(parseImages(value)).toBeUndefined()
  })

  it('should parse the images from text', () => {
    const value = 'https://example.com/small.jpg 300w'
    const expected = [{ href: 'https://example.com/small.jpg', width: 300 }]

    expect(parseImages(value)).toEqual(expected)
  })

  it('should return undefined for non-object input', () => {
    expect(parseImages('not an object')).toBeUndefined()
    expect(parseImages(undefined)).toBeUndefined()
  })
})

describe('retrieveImages', () => {
  it('should parse new podcast:image format', () => {
    const value = {
      'podcast:image': [
        {
          '@href': 'https://example.com/image1.jpg',
          '@alt': 'Image 1',
        },
        {
          '@href': 'https://example.com/image2.jpg',
        },
      ],
    }
    const expected = [
      {
        href: 'https://example.com/image1.jpg',
        alt: 'Image 1',
      },
      {
        href: 'https://example.com/image2.jpg',
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should parse legacy podcast:images srcset format as fallback', () => {
    const value = {
      'podcast:images': {
        '@srcset':
          'https://example.com/image-600.jpg 600w, https://example.com/image-1200.jpg 1200w',
      },
    }
    const expected = [
      {
        href: 'https://example.com/image-600.jpg',
        width: 600,
      },
      {
        href: 'https://example.com/image-1200.jpg',
        width: 1200,
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should prefer new podcast:image over legacy podcast:images', () => {
    const value = {
      'podcast:image': {
        '@href': 'https://example.com/new-image.jpg',
      },
      'podcast:images': {
        '@srcset': 'https://example.com/old-image.jpg 600w',
      },
    }
    const expected = [
      {
        href: 'https://example.com/new-image.jpg',
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should prefer legacy podcast:images over a podcast:image written as text', () => {
    const value = {
      'podcast:image': 'https://example.com/image.jpg',
      'podcast:images': {
        '@srcset': 'https://example.com/image-300.jpg 300w',
      },
    }
    const expected = [
      {
        href: 'https://example.com/image-300.jpg',
        width: 300,
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should prefer legacy podcast:images over a podcast:image with a blank address', () => {
    const value = {
      'podcast:image': {
        '@href': ' ',
      },
      'podcast:images': {
        '@srcset': 'https://example.com/image-300.jpg 300w',
      },
    }
    const expected = [
      {
        href: 'https://example.com/image-300.jpg',
        width: 300,
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should prefer a podcast:image written as text with attributes over podcast:images', () => {
    const value = {
      'podcast:image': {
        '#text': 'https://example.com/image.jpg',
        '@width': '3000',
      },
      'podcast:images': {
        '@srcset': 'https://example.com/image-300.jpg 300w',
      },
    }
    const expected = [
      {
        href: 'https://example.com/image.jpg',
        width: 3000,
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should parse a podcast:image written as text', () => {
    const value = {
      'podcast:image': 'https://example.com/image.jpg',
    }
    const expected = [
      {
        href: 'https://example.com/image.jpg',
      },
    ]

    expect(retrieveImages(value)).toEqual(expected)
  })

  it('should return undefined when neither format is present', () => {
    const value = {
      'podcast:other': 'value',
    }

    expect(retrieveImages(value)).toBeUndefined()
  })
})

describe('parseLiveItem', () => {
  it('should parse complete liveItem object', () => {
    const value = {
      '@status': 'live',
      '@start': '2023-06-15T15:00:00Z',
      '@end': '2023-06-15T16:00:00Z',
      'podcast:contentlink': [
        {
          '@href': 'https://example.com/livestream',
          '#text': 'Watch our livestream',
        },
        {
          '@href': 'https://example.com/chat',
          '#text': 'Join the chat',
        },
      ],
      // Below are items from a regular Item object.
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
        },
      ],
      'podcast:location': {
        '#text': 'New York, NY',
        '@geo': '40.7128,-74.0060',
      },
      'podcast:funding': {
        '@url': 'https://example.com/live/donate',
        '#text': 'Support the show',
      },
    }
    const expected = {
      status: 'live',
      start: '2023-06-15T15:00:00Z',
      end: '2023-06-15T16:00:00Z',
      contentLinks: [
        {
          href: 'https://example.com/livestream',
          display: 'Watch our livestream',
        },
        {
          href: 'https://example.com/chat',
          display: 'Join the chat',
        },
      ],
      persons: [
        {
          display: 'Jane Doe',
          role: 'host',
        },
      ],
      locations: [
        {
          display: 'New York, NY',
          geo: '40.7128,-74.0060',
        },
      ],
      fundings: [
        {
          url: 'https://example.com/live/donate',
          display: 'Support the show',
        },
      ],
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should parse liveItem with only required fields', () => {
    const value = {
      '@status': 'pending',
      '@start': '2023-06-15T15:00:00Z',
    }
    const expected = {
      status: 'pending',
      start: '2023-06-15T15:00:00Z',
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should parse liveItem with single contentLink as object', () => {
    const value = {
      '@status': 'live',
      '@start': '2023-06-15T15:00:00Z',
      'podcast:contentlink': {
        '@href': 'https://example.com/livestream',
        '#text': 'Watch our livestream',
      },
    }
    const expected = {
      status: 'live',
      start: '2023-06-15T15:00:00Z',
      contentLinks: [
        {
          href: 'https://example.com/livestream',
          display: 'Watch our livestream',
        },
      ],
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@status': 123,
      '@start': 456,
      '@end': 789,
    }
    const expected = {
      status: '123',
      start: '456',
      end: '789',
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@status': 'live',
      '@start': '2023-06-15T15:00:00Z',
      '@invalid': 'property',
      'podcast:contentlink': [
        {
          '@href': 'https://example.com/livestream',
          '#text': 'Watch our livestream',
        },
        {
          '#text': 'Invalid link', // Missing href.
        },
      ],
    }
    const expected = {
      status: 'live',
      start: '2023-06-15T15:00:00Z',
      contentLinks: [
        {
          href: 'https://example.com/livestream',
          display: 'Watch our livestream',
        },
        {
          display: 'Invalid link',
        },
      ],
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should handle partial objects (missing status)', () => {
    const value = {
      '@start': '2023-06-15T15:00:00Z',
      '@end': '2023-06-15T16:00:00Z',
    }
    const expected = {
      start: '2023-06-15T15:00:00Z',
      end: '2023-06-15T16:00:00Z',
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should handle partial objects (missing start)', () => {
    const value = {
      '@status': 'live',
      '@end': '2023-06-15T16:00:00Z',
    }
    const expected = {
      status: 'live',
      end: '2023-06-15T16:00:00Z',
    }

    expect(parseLiveItem(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseLiveItem(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseLiveItem(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLiveItem('not an object')).toBeUndefined()
    expect(parseLiveItem(undefined)).toBeUndefined()
    expect(parseLiveItem(null)).toBeUndefined()
    expect(parseLiveItem([])).toBeUndefined()
  })

  it.todo('should parse start and end with custom parseDateFn', () => {
    // Pass options.parseDateFn that converts the RFC 3339 strings into Date instances.
    // Expected: start and end equal the values returned by parseDateFn instead of raw strings.
  })
})

describe('parseContentLink', () => {
  it('should parse complete content link object', () => {
    const value = {
      '@href': 'https://example.com/livestream',
      '#text': 'Watch our livestream',
    }
    const expected = {
      href: 'https://example.com/livestream',
      display: 'Watch our livestream',
    }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '@href': 'https://example.com/livestream',
      '#text': 123,
    }
    const expected = {
      href: 'https://example.com/livestream',
      display: '123',
    }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@href': 'https://example.com/livestream',
      '#text': 'Watch our livestream',
      '@invalid': 'property',
    }
    const expected = {
      href: 'https://example.com/livestream',
      display: 'Watch our livestream',
    }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should handle partial objects (missing href)', () => {
    const value = {
      '#text': 'Watch our livestream',
    }
    const expected = {
      display: 'Watch our livestream',
    }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseContentLink(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseContentLink(value)).toBeUndefined()
  })

  it('should parse href from text', () => {
    const value = 'https://example.com/live'
    const expected = { href: 'https://example.com/live' }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should keep a caption out of the href', () => {
    const value = {
      '#text': 'Read more',
      '@href': '',
    }
    const expected = { display: 'Read more' }

    expect(parseContentLink(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseContentLink('not an object')).toBeUndefined()
    expect(parseContentLink(undefined)).toBeUndefined()
    expect(parseContentLink(null)).toBeUndefined()
    expect(parseContentLink([])).toBeUndefined()
  })
})

describe('parseSocialInteract', () => {
  it('should parse complete social interact object', () => {
    const value = {
      '@uri': 'https://example.com/episodes/1/comments',
      '@protocol': 'activitypub',
      '@accountid': 'user@example.com',
      '@accounturl': 'https://example.com/users/user',
      '@priority': 1,
    }
    const expected = {
      uri: 'https://example.com/episodes/1/comments',
      protocol: 'activitypub',
      accountId: 'user@example.com',
      accountUrl: 'https://example.com/users/user',
      priority: 1,
    }

    expect(parseSocialInteract(value)).toEqual(expected)
  })

  it('should parse social interact with only required fields', () => {
    const value = {
      '@protocol': 'disabled',
    }
    const expected = {
      protocol: 'disabled',
    }

    expect(parseSocialInteract(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '@uri': 'https://example.com/episodes/1/comments',
      '@protocol': 'activitypub',
      '@priority': '5',
    }
    const expected = {
      uri: 'https://example.com/episodes/1/comments',
      protocol: 'activitypub',
      priority: 5,
    }

    expect(parseSocialInteract(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@uri': 'https://example.com/episodes/1/comments',
      '@protocol': 'activitypub',
      '@invalid': 'property',
    }
    const expected = {
      uri: 'https://example.com/episodes/1/comments',
      protocol: 'activitypub',
    }

    expect(parseSocialInteract(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseSocialInteract(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseSocialInteract(value)).toBeUndefined()
  })

  it('should parse uri from text', () => {
    const value = 'https://podcastindex.social/web/@dave/108013847520053258'
    const expected = { uri: 'https://podcastindex.social/web/@dave/108013847520053258' }

    expect(parseSocialInteract(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseSocialInteract('not an object')).toBeUndefined()
    expect(parseSocialInteract(undefined)).toBeUndefined()
    expect(parseSocialInteract(null)).toBeUndefined()
    expect(parseSocialInteract([])).toBeUndefined()
  })
})

describe('parseChat', () => {
  it('should parse complete chat object', () => {
    const value = {
      '@server': 'irc.example.com',
      '@protocol': 'irc',
      '@accountid': 'user123',
      '@space': 'general',
    }
    const expected = {
      server: 'irc.example.com',
      protocol: 'irc',
      accountId: 'user123',
      space: 'general',
    }

    expect(parseChat(value)).toEqual(expected)
  })

  it('should parse chat with only required fields', () => {
    const value = {
      '@server': 'matrix.example.org',
      '@protocol': 'matrix',
    }
    const expected = {
      server: 'matrix.example.org',
      protocol: 'matrix',
    }

    expect(parseChat(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@server': 'xmpp.example.com',
      '@protocol': 'xmpp',
      '@invalid': 'property',
    }
    const expected = {
      server: 'xmpp.example.com',
      protocol: 'xmpp',
    }

    expect(parseChat(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseChat(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseChat(value)).toBeUndefined()
  })

  it('should parse server from text', () => {
    const value = 'irc.example.com'
    const expected = { server: 'irc.example.com' }

    expect(parseChat(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parseChat(undefined)).toBeUndefined()
    expect(parseChat(null)).toBeUndefined()
    expect(parseChat([])).toBeUndefined()
  })
})

describe('parseBlock', () => {
  it('should parse complete block object', () => {
    const value = {
      '#text': 'yes',
      '@id': 'spotify',
    }
    const expected = {
      value: true,
      id: 'spotify',
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should parse block with only required value field (as object)', () => {
    const value = {
      '#text': 'yes',
    }
    const expected = {
      value: true,
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should parse block with only required value field (as string)', () => {
    const value = 'yes'
    const expected = {
      value: true,
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should parse block with only required value field with negative value', () => {
    const value = {
      '#text': 'no',
    }
    const expected = {
      value: false,
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'yes',
      '@id': 'spotify',
      '@invalid': 'property',
    }
    const expected = {
      value: true,
      id: 'spotify',
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should return false value if not a valid yes/no string', () => {
    const value = {
      '#text': 'invalid',
      '@id': 'spotify',
    }
    const expected = {
      value: false,
      id: 'spotify',
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should handle partial objects (missing value)', () => {
    const value = {
      '@id': 'spotify',
    }
    const expected = {
      id: 'spotify',
    }

    expect(parseBlock(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseBlock(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseBlock(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseBlock(undefined)).toBeUndefined()
    expect(parseBlock(null)).toBeUndefined()
    expect(parseBlock([])).toBeUndefined()
  })
})

describe('parseTxt', () => {
  it('should parse complete txt object', () => {
    const value = {
      '#text': 'Additional podcast information',
      '@purpose': 'description',
    }
    const expected = {
      display: 'Additional podcast information',
      purpose: 'description',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should parse txt with only required display field (as object)', () => {
    const value = {
      '#text': 'Additional podcast information',
    }
    const expected = {
      display: 'Additional podcast information',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should parse txt with only required display field (as string)', () => {
    const value = 'Additional podcast information'
    const expected = {
      display: 'Additional podcast information',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '#text': 'Additional podcast information',
      '@purpose': 123,
    }
    const expected = {
      display: 'Additional podcast information',
      purpose: '123',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'Additional podcast information',
      '@purpose': 'description',
      '@invalid': 'property',
    }
    const expected = {
      display: 'Additional podcast information',
      purpose: 'description',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should handle partial objects (missing display)', () => {
    const value = {
      '@purpose': 'description',
    }
    const expected = {
      purpose: 'description',
    }

    expect(parseTxt(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseTxt(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseTxt(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseTxt(undefined)).toBeUndefined()
    expect(parseTxt(null)).toBeUndefined()
    expect(parseTxt([])).toBeUndefined()
  })
})

describe('parseRemoteItem', () => {
  it('should parse complete remote item object', () => {
    const value = {
      '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      '@feedurl': 'https://example.com/feed.xml',
      '@itemguid': 'urn:uuid:4cef2a1f-9b8e-56fc-ba91-f7e401311de3',
      '@medium': 'podcast',
      '@title': 'Example Podcast',
    }
    const expected = {
      feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      feedUrl: 'https://example.com/feed.xml',
      itemGuid: 'urn:uuid:4cef2a1f-9b8e-56fc-ba91-f7e401311de3',
      medium: 'podcast',
      title: 'Example Podcast',
    }

    expect(parseRemoteItem(value)).toEqual(expected)
  })

  it('should parse remote item with only required feedGuid field', () => {
    const value = {
      '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
    }
    const expected = {
      feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
    }

    expect(parseRemoteItem(value)).toEqual(expected)
  })

  it('should handle coercible number values', () => {
    const value = {
      '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      '@medium': 123,
    }
    const expected = {
      feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      medium: '123',
    }

    expect(parseRemoteItem(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      '@feedurl': 'https://example.com/feed.xml',
      '@invalid': 'property',
    }
    const expected = {
      feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      feedUrl: 'https://example.com/feed.xml',
    }

    expect(parseRemoteItem(value)).toEqual(expected)
  })

  it('should handle partial objects (missing feedGuid)', () => {
    const value = {
      '@feedurl': 'https://example.com/feed.xml',
      '@itemguid': 'urn:uuid:4cef2a1f-9b8e-56fc-ba91-f7e401311de3',
    }
    const expected = {
      feedUrl: 'https://example.com/feed.xml',
      itemGuid: 'urn:uuid:4cef2a1f-9b8e-56fc-ba91-f7e401311de3',
    }

    expect(parseRemoteItem(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseRemoteItem(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseRemoteItem(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseRemoteItem('not an object')).toBeUndefined()
    expect(parseRemoteItem(undefined)).toBeUndefined()
    expect(parseRemoteItem(null)).toBeUndefined()
    expect(parseRemoteItem([])).toBeUndefined()
  })
})

describe('parsePodroll', () => {
  it('should parse podroll with remoteItems', () => {
    const value = {
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          '@feedurl': 'https://example.com/feed1.xml',
        },
        {
          '@feedguid': 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
          '@feedurl': 'https://example.com/feed2.xml',
        },
      ],
    }
    const expected = {
      remoteItems: [
        {
          feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          feedUrl: 'https://example.com/feed1.xml',
        },
        {
          feedGuid: 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
          feedUrl: 'https://example.com/feed2.xml',
        },
      ],
    }

    expect(parsePodroll(value)).toEqual(expected)
  })

  it('should parse podroll with single remoteItem', () => {
    const value = {
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        '@feedurl': 'https://example.com/feed.xml',
      },
    }
    const expected = {
      remoteItems: [
        {
          feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          feedUrl: 'https://example.com/feed.xml',
        },
      ],
    }

    expect(parsePodroll(value)).toEqual(expected)
  })

  it('should include all remoteItems including partial ones', () => {
    const value = {
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          '@feedurl': 'https://example.com/feed1.xml',
        },
        {
          '@feedurl': 'https://example.com/feed2.xml',
        },
      ],
    }
    const expected = {
      remoteItems: [
        {
          feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          feedUrl: 'https://example.com/feed1.xml',
        },
        {
          feedUrl: 'https://example.com/feed2.xml',
        },
      ],
    }

    expect(parsePodroll(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        },
      ],
      '@invalid': 'property',
    }
    const expected = {
      remoteItems: [
        {
          feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        },
      ],
    }

    expect(parsePodroll(value)).toEqual(expected)
  })

  it('should include all remoteItems even if they appear invalid', () => {
    const value = {
      'podcast:remoteitem': [
        { '@feedurl': 'https://example.com/feed1.xml' },
        { '@medium': 'podcast' },
      ],
    }
    const expected = {
      remoteItems: [
        {
          feedUrl: 'https://example.com/feed1.xml',
        },
        {
          medium: 'podcast',
        },
      ],
    }

    expect(parsePodroll(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parsePodroll(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parsePodroll(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePodroll('not an object')).toBeUndefined()
    expect(parsePodroll(undefined)).toBeUndefined()
    expect(parsePodroll(null)).toBeUndefined()
    expect(parsePodroll([])).toBeUndefined()
  })
})

describe('parseUpdateFrequency', () => {
  it('should parse complete update frequency object', () => {
    const value = {
      '#text': 'Weekly on Mondays',
      '@complete': 'true',
      '@dtstart': '2023-01-01',
      '@rrule': 'FREQ=WEEKLY;BYDAY=MO',
    }
    const expected = {
      display: 'Weekly on Mondays',
      complete: true,
      dtstart: '2023-01-01',
      rrule: 'FREQ=WEEKLY;BYDAY=MO',
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should parse update frequency with only required display field (as object)', () => {
    const value = {
      '#text': 'Weekly on Mondays',
    }
    const expected = {
      display: 'Weekly on Mondays',
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should parse update frequency with only required display field (as string)', () => {
    const value = 'Weekly on Mondays'
    const expected = {
      display: 'Weekly on Mondays',
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 'Weekly on Mondays',
      '@complete': 'true',
    }
    const expected = {
      display: 'Weekly on Mondays',
      complete: true,
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'Weekly on Mondays',
      '@dtstart': '2023-01-01',
      '@invalid': 'property',
    }
    const expected = {
      display: 'Weekly on Mondays',
      dtstart: '2023-01-01',
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should handle partial objects (missing display)', () => {
    const value = {
      '@complete': 'true',
      '@dtstart': '2023-01-01',
    }
    const expected = {
      complete: true,
      dtstart: '2023-01-01',
    }

    expect(parseUpdateFrequency(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseUpdateFrequency(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseUpdateFrequency(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseUpdateFrequency(undefined)).toBeUndefined()
    expect(parseUpdateFrequency(null)).toBeUndefined()
    expect(parseUpdateFrequency([])).toBeUndefined()
  })

  it.todo('should parse dtstart with custom parseDateFn', () => {
    // Pass options.parseDateFn that converts the RFC 3339 string into a Date instance.
    // Expected: dtstart equals the value returned by parseDateFn instead of the raw string.
  })
})

describe('parsePodping', () => {
  it('should parse complete podping object', () => {
    const value = {
      '@usespodping': 'true',
    }
    const expected = {
      usesPodping: true,
    }

    expect(parsePodping(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@usespodping': 'false',
      '@invalid': 'property',
    }
    const expected = {
      usesPodping: false,
    }

    expect(parsePodping(value)).toEqual(expected)
  })

  it('should return undefined if usesPodping is missing', () => {
    const value = {
      '@somethingelse': 'value',
    }

    expect(parsePodping(value)).toBeUndefined()
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parsePodping(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parsePodping(value)).toBeUndefined()
  })

  it('should parse usesPodping from text', () => {
    const value = 'true'
    const expected = { usesPodping: true }

    expect(parsePodping(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePodping('not an object')).toBeUndefined()
    expect(parsePodping(undefined)).toBeUndefined()
    expect(parsePodping(null)).toBeUndefined()
    expect(parsePodping([])).toBeUndefined()
  })
})

describe('parsePublisher', () => {
  it('should parse complete publisher object', () => {
    const value = {
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:publisher-guid-123',
        '@feedurl': 'https://publisher.example.com/feed.xml',
        '@medium': 'publisher',
      },
    }
    const expected = {
      remoteItem: {
        feedGuid: 'urn:uuid:publisher-guid-123',
        feedUrl: 'https://publisher.example.com/feed.xml',
        medium: 'publisher',
      },
    }

    expect(parsePublisher(value)).toEqual(expected)
  })

  it('should parse publisher with minimal remoteItem', () => {
    const value = {
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:minimal-publisher',
      },
    }
    const expected = {
      remoteItem: {
        feedGuid: 'urn:uuid:minimal-publisher',
      },
    }

    expect(parsePublisher(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:publisher-guid-456',
        '@feedurl': 'https://publisher.example.com/feed.xml',
      },
      '@invalid': 'property',
    }
    const expected = {
      remoteItem: {
        feedGuid: 'urn:uuid:publisher-guid-456',
        feedUrl: 'https://publisher.example.com/feed.xml',
      },
    }

    expect(parsePublisher(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parsePublisher(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parsePublisher(value)).toBeUndefined()
  })

  it('should handle multiple remoteItem elements by taking the first one', () => {
    const value = {
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:first-publisher',
          '@feedurl': 'https://first.example.com/feed.xml',
          '@medium': 'publisher',
        },
        {
          '@feedguid': 'urn:uuid:second-publisher',
          '@feedurl': 'https://second.example.com/feed.xml',
          '@medium': 'publisher',
        },
      ],
    }
    const expected = {
      remoteItem: {
        feedGuid: 'urn:uuid:first-publisher',
        feedUrl: 'https://first.example.com/feed.xml',
        medium: 'publisher',
      },
    }

    expect(parsePublisher(value)).toEqual(expected)
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePublisher('not an object')).toBeUndefined()
    expect(parsePublisher(undefined)).toBeUndefined()
    expect(parsePublisher(null)).toBeUndefined()
    expect(parsePublisher([])).toBeUndefined()
  })
})

describe('parseValueTimeSplit', () => {
  const expectedFull = {
    startTime: 120.5,
    duration: 30.0,
    remoteStartTime: 0,
    remotePercentage: 50,
    remoteItem: {
      feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      feedUrl: 'https://example.com/feed.xml',
    },
    valueRecipients: [
      {
        type: 'payment',
        address: 'example@example.com',
        split: 50,
      },
      {
        type: 'payment',
        address: 'another@example.com',
        split: 50,
      },
    ],
  }

  it('should parse complete value time split object', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      '@remotestarttime': 0,
      '@remotepercentage': 50,
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        '@feedurl': 'https://example.com/feed.xml',
      },
      'podcast:valuerecipient': [
        {
          '@type': 'payment',
          '@address': 'example@example.com',
          '@split': 50,
        },
        {
          '@type': 'payment',
          '@address': 'another@example.com',
          '@split': 50,
        },
      ],
    }

    expect(parseValueTimeSplit(value)).toEqual(expectedFull)
  })

  it('should parse complete value time split object (with array of values)', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      '@remotestarttime': 0,
      '@remotepercentage': 50,
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          '@feedurl': 'https://example.com/feed.xml',
        },
      ],
      'podcast:valuerecipient': [
        {
          '@type': 'payment',
          '@address': 'example@example.com',
          '@split': 50,
        },
        {
          '@type': 'payment',
          '@address': 'another@example.com',
          '@split': 50,
        },
      ],
    }

    expect(parseValueTimeSplit(value)).toEqual(expectedFull)
  })

  it('should parse value time split with only required fields', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle coercible string values for numbers', () => {
    const value = {
      '@starttime': '120.5',
      '@duration': '30',
      '@remotepercentage': '50',
    }
    const expected = {
      startTime: 120.5,
      duration: 30,
      remotePercentage: 50,
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle single value recipient', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      'podcast:valuerecipient': {
        '@type': 'payment',
        '@address': 'example@example.com',
        '@split': 100,
      },
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
      valueRecipients: [
        {
          type: 'payment',
          address: 'example@example.com',
          split: 100,
        },
      ],
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle remoteItem correctly', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      'podcast:remoteitem': {
        '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        '@feedurl': 'https://example.com/feed.xml',
      },
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
      remoteItem: {
        feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
        feedUrl: 'https://example.com/feed.xml',
      },
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should include all value recipients including partial ones', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      'podcast:valuerecipient': [
        { '@type': 'payment', '@address': 'example@example.com', '@split': '30' },
        { '@type': 'payment' },
        { '@address': 'missing-type@example.com' },
      ],
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
      valueRecipients: [
        {
          type: 'payment',
          address: 'example@example.com',
          split: 30,
        },
        {
          type: 'payment',
        },
        {
          address: 'missing-type@example.com',
        },
      ],
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should include partial remoteItem', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      'podcast:remoteitem': {
        '@feedurl': 'https://example.com/feed.xml',
      },
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
      remoteItem: {
        feedUrl: 'https://example.com/feed.xml',
      },
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '@starttime': 120.5,
      '@duration': 30.0,
      '@invalid': 'property',
      random: 'value',
    }
    const expected = {
      startTime: 120.5,
      duration: 30.0,
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle partial objects (missing startTime)', () => {
    const value = {
      '@duration': 30.0,
      '@remotepercentage': 50,
    }
    const expected = {
      duration: 30.0,
      remotePercentage: 50,
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should handle partial objects (missing duration)', () => {
    const value = {
      '@starttime': 120.5,
      '@remotepercentage': 50,
    }
    const expected = {
      startTime: 120.5,
      remotePercentage: 50,
    }

    expect(parseValueTimeSplit(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseValueTimeSplit(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseValueTimeSplit(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseValueTimeSplit('not an object')).toBeUndefined()
    expect(parseValueTimeSplit(undefined)).toBeUndefined()
    expect(parseValueTimeSplit(null)).toBeUndefined()
    expect(parseValueTimeSplit([])).toBeUndefined()
  })
})

describe('retrieveItem', () => {
  const expectedFull = {
    transcripts: [
      {
        url: 'https://example.com/transcript.json',
        type: 'application/json',
        language: 'en',
      },
    ],
    fundings: [
      {
        url: 'https://example.com/episodes/1/donate',
        display: 'Support this episode',
      },
    ],
    chapters: {
      url: 'https://example.com/chapters.json',
      type: 'application/json',
    },
    soundbites: [
      {
        startTime: 60,
        duration: 30,
        display: 'This is a key moment',
      },
    ],
    persons: [
      {
        display: 'Jane Doe',
        role: 'host',
        img: 'https://example.com/janedoe.jpg',
      },
      {
        display: 'John Smith',
        role: 'guest',
      },
    ],
    locations: [
      {
        display: 'New York, NY',
        geo: '40.7128,-74.0060',
      },
    ],
    season: {
      number: 2,
      name: 'Second Season',
    },
    episode: {
      number: 5,
      display: 'The Fifth Episode',
    },
    license: {
      display: 'CC BY 4.0',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    },
    alternateEnclosures: [
      {
        type: 'audio/mpeg',
        length: 12345678,
        bitrate: 128000,
        sources: [
          {
            uri: 'https://example.com/episode.mp3',
          },
        ],
      },
    ],
    values: [
      {
        type: 'lightning',
        method: 'keysend',
        suggested: 0.00000005,
        valueRecipients: [
          {
            type: 'node',
            address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
            split: 100,
          },
        ],
      },
    ],
    contentLinks: [
      {
        href: 'https://example.com/episodes/1/discussion',
        display: 'Join the discussion',
      },
    ],
    socialInteracts: [
      {
        uri: 'https://example.com/episodes/1/comments',
        protocol: 'activitypub',
      },
    ],
    images: [
      {
        href: 'image-1x.jpg',
      },
      {
        href: 'image-2x.jpg',
      },
    ],
    txts: [
      {
        display: 'Additional information',
        purpose: 'description',
      },
    ],
  }

  it('should parse a complete item with all podcast namespace elements', () => {
    const value = {
      'podcast:transcript': [
        {
          '@url': 'https://example.com/transcript.json',
          '@type': 'application/json',
          '@language': 'en',
        },
      ],
      'podcast:funding': {
        '@url': 'https://example.com/episodes/1/donate',
        '#text': 'Support this episode',
      },
      'podcast:chapters': {
        '@url': 'https://example.com/chapters.json',
        '@type': 'application/json',
      },
      'podcast:soundbite': [
        {
          '@starttime': 60,
          '@duration': 30,
          '#text': 'This is a key moment',
        },
      ],
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
          '@img': 'https://example.com/janedoe.jpg',
        },
        {
          '#text': 'John Smith',
          '@role': 'guest',
        },
      ],
      'podcast:location': {
        '#text': 'New York, NY',
        '@geo': '40.7128,-74.0060',
      },
      'podcast:season': {
        '#text': 2,
        '@name': 'Second Season',
      },
      'podcast:episode': {
        '#text': 5,
        '@display': 'The Fifth Episode',
      },
      'podcast:license': {
        '#text': 'CC BY 4.0',
        '@url': 'https://creativecommons.org/licenses/by/4.0/',
      },
      'podcast:alternateenclosure': [
        {
          '@type': 'audio/mpeg',
          '@length': 12345678,
          '@bitrate': 128000,
          'podcast:source': {
            '@uri': 'https://example.com/episode.mp3',
          },
        },
      ],
      'podcast:value': {
        '@type': 'lightning',
        '@method': 'keysend',
        '@suggested': 0.00000005,
        'podcast:valuerecipient': {
          '@type': 'node',
          '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
          '@split': 100,
        },
      },
      'podcast:images': {
        '@srcset': 'image-1x.jpg 1x, image-2x.jpg 2x',
      },
      'podcast:contentlink': [
        {
          '@href': 'https://example.com/episodes/1/discussion',
          '#text': 'Join the discussion',
        },
      ],
      'podcast:socialinteract': [
        {
          '@uri': 'https://example.com/episodes/1/comments',
          '@protocol': 'activitypub',
        },
      ],
      'podcast:txt': [
        {
          '#text': 'Additional information',
          '@purpose': 'description',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expectedFull)
  })

  it('should parse a complete item with all podcast namespace elements (with array of values)', () => {
    const value = {
      'podcast:transcript': [
        {
          '@url': 'https://example.com/transcript.json',
          '@type': 'application/json',
          '@language': 'en',
        },
      ],
      'podcast:funding': [
        {
          '@url': 'https://example.com/episodes/1/donate',
          '#text': 'Support this episode',
        },
      ],
      'podcast:chapters': [
        {
          '@url': 'https://example.com/chapters.json',
          '@type': 'application/json',
        },
      ],
      'podcast:soundbite': [
        {
          '@starttime': 60,
          '@duration': 30,
          '#text': 'This is a key moment',
        },
      ],
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
          '@img': 'https://example.com/janedoe.jpg',
        },
        {
          '#text': 'John Smith',
          '@role': 'guest',
        },
      ],
      'podcast:location': [
        {
          '#text': 'New York, NY',
          '@geo': '40.7128,-74.0060',
        },
      ],
      'podcast:season': [
        {
          '#text': 2,
          '@name': 'Second Season',
        },
      ],
      'podcast:episode': [
        {
          '#text': 5,
          '@display': 'The Fifth Episode',
        },
      ],
      'podcast:license': [
        {
          '#text': 'CC BY 4.0',
          '@url': 'https://creativecommons.org/licenses/by/4.0/',
        },
      ],
      'podcast:alternateenclosure': [
        {
          '@type': 'audio/mpeg',
          '@length': 12345678,
          '@bitrate': 128000,
          'podcast:source': {
            '@uri': 'https://example.com/episode.mp3',
          },
        },
      ],
      'podcast:value': [
        {
          '@type': 'lightning',
          '@method': 'keysend',
          '@suggested': 0.00000005,
          'podcast:valuerecipient': {
            '@type': 'node',
            '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
            '@split': 100,
          },
        },
      ],
      'podcast:images': [
        {
          '@srcset': 'image-1x.jpg 1x, image-2x.jpg 2x',
        },
      ],
      'podcast:contentlink': [
        {
          '@href': 'https://example.com/episodes/1/discussion',
          '#text': 'Join the discussion',
        },
      ],
      'podcast:socialinteract': [
        {
          '@uri': 'https://example.com/episodes/1/comments',
          '@protocol': 'activitypub',
        },
      ],
      'podcast:txt': [
        {
          '#text': 'Additional information',
          '@purpose': 'description',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expectedFull)
  })

  it('should parse item with single transcript element', () => {
    const value = {
      'podcast:transcript': {
        '@url': 'https://example.com/transcript.json',
        '@type': 'application/json',
      },
    }
    const expected = {
      transcripts: [
        {
          url: 'https://example.com/transcript.json',
          type: 'application/json',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })

  it('should parse item with multiple transcript elements', () => {
    const value = {
      'podcast:transcript': [
        {
          '@url': 'https://example.com/transcript.json',
          '@type': 'application/json',
          '@language': 'en',
        },
        {
          '@url': 'https://example.com/transcript-es.json',
          '@type': 'application/json',
          '@language': 'es',
        },
      ],
    }
    const expected = {
      transcripts: [
        {
          url: 'https://example.com/transcript.json',
          type: 'application/json',
          language: 'en',
        },
        {
          url: 'https://example.com/transcript-es.json',
          type: 'application/json',
          language: 'es',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })

  it('should include all transcript elements including partial ones', () => {
    const value = {
      'podcast:transcript': [
        {
          '@url': 'https://example.com/transcript.json',
          '@type': 'application/json',
        },
        {
          '@type': 'application/json', // Missing url.
        },
        {
          '@url': 'https://example.com/transcript2.json', // Missing type.
        },
      ],
    }
    const expected = {
      transcripts: [
        {
          url: 'https://example.com/transcript.json',
          type: 'application/json',
        },
        {
          type: 'application/json',
        },
        {
          url: 'https://example.com/transcript2.json',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })

  it('should include all elements including partial ones', () => {
    const value = {
      'podcast:transcript': {
        '@url': 'https://example.com/transcript.json',
        '@type': 'application/json',
      },
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
        },
        {
          '@role': 'guest', // Missing name.
        },
      ],
      'podcast:soundbite': [
        {
          '@starttime': 60,
          '@duration': 30,
          '#text': 'Key moment',
        },
        {
          '@starttime': 120, // Missing duration.
          '#text': 'Another moment',
        },
      ],
    }
    const expected = {
      transcripts: [
        {
          url: 'https://example.com/transcript.json',
          type: 'application/json',
        },
      ],
      persons: [
        {
          display: 'Jane Doe',
          role: 'host',
        },
        {
          role: 'guest',
        },
      ],
      soundbites: [
        {
          startTime: 60,
          duration: 30,
          display: 'Key moment',
        },
        {
          startTime: 120,
          display: 'Another moment',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      'podcast:season': 2,
      'podcast:episode': {
        '#text': '5',
        '@display': 123,
      },
      'podcast:soundbite': {
        '@starttime': '60.5',
        '@duration': '30.25',
        '#text': 456,
      },
    }
    const expected = {
      season: {
        number: 2,
      },
      episode: {
        number: 5,
        display: '123',
      },
      soundbites: [
        {
          startTime: 60.5,
          duration: 30.25,
          display: '456',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(retrieveItem(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(retrieveItem('not an object')).toBeUndefined()
    expect(retrieveItem(undefined)).toBeUndefined()
    expect(retrieveItem(null)).toBeUndefined()
    expect(retrieveItem([])).toBeUndefined()
    expect(retrieveItem(123)).toBeUndefined()
  })

  it('should include all parsed properties even if partial', () => {
    const value = {
      'podcast:transcript': {
        '@type': 'application/json', // Missing url.
      },
      'podcast:person': {
        '@role': 'host', // Missing display.
      },
    }
    const expected = {
      transcripts: [
        {
          type: 'application/json',
        },
      ],
      persons: [
        {
          role: 'host',
        },
      ],
    }

    expect(retrieveItem(value)).toEqual(expected)
  })
})

describe('retrieveFeed', () => {
  const expectedFull = {
    locked: {
      value: true,
      owner: 'Example Podcaster',
    },
    fundings: [
      {
        url: 'https://example.com/donate',
        display: 'Support the show',
      },
    ],
    persons: [
      {
        display: 'Jane Doe',
        role: 'host',
        img: 'https://example.com/janedoe.jpg',
      },
    ],
    locations: [
      {
        display: 'San Francisco, CA',
        geo: '37.7749,-122.4194',
      },
    ],
    trailers: [
      {
        display: 'Season 2 Trailer',
        url: 'https://example.com/trailer.mp3',
        pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
        length: 12345678,
        type: 'audio/mpeg',
      },
    ],
    license: {
      display: 'CC BY 4.0',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    },
    guid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
    values: [
      {
        type: 'lightning',
        method: 'keysend',
        suggested: 0.00000005,
        valueRecipients: [
          {
            type: 'node',
            address: '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
            split: 100,
          },
        ],
      },
    ],
    medium: 'podcast',
    images: [
      {
        href: 'image-1x.jpg',
      },
      {
        href: 'image-2x.jpg',
      },
    ],
    liveItems: [
      {
        status: 'live',
        start: '2023-06-15T15:00:00Z',
        end: '2023-06-15T16:00:00Z',
        contentLinks: [
          {
            href: 'https://example.com/live',
            display: 'Watch live',
          },
        ],
      },
    ],
    blocks: [
      {
        value: true,
        id: 'spotify',
      },
    ],
    socialInteracts: [
      {
        uri: 'https://example.com/comments',
        protocol: 'activitypub',
      },
    ],
    txts: [
      {
        display: 'Additional podcast information',
        purpose: 'description',
      },
    ],
    remoteItems: [
      {
        feedGuid: 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
        feedUrl: 'https://example.com/feed2.xml',
      },
    ],
    podroll: {
      remoteItems: [
        {
          feedGuid: 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
          feedUrl: 'https://example.com/feed1.xml',
        },
        {
          feedGuid: 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
          feedUrl: 'https://example.com/feed2.xml',
        },
      ],
    },
    updateFrequency: {
      display: 'Weekly on Mondays',
      complete: true,
    },
    podping: {
      usesPodping: true,
    },
  }

  it('should parse a complete feed with all podcast namespace elements', () => {
    const value = {
      'podcast:locked': {
        '#text': 'yes',
        '@owner': 'Example Podcaster',
      },
      'podcast:funding': [
        {
          '@url': 'https://example.com/donate',
          '#text': 'Support the show',
        },
      ],
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
          '@img': 'https://example.com/janedoe.jpg',
        },
      ],
      'podcast:location': {
        '#text': 'San Francisco, CA',
        '@geo': '37.7749,-122.4194',
      },
      'podcast:trailer': [
        {
          '#text': 'Season 2 Trailer',
          '@url': 'https://example.com/trailer.mp3',
          '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
          '@length': 12345678,
          '@type': 'audio/mpeg',
        },
      ],
      'podcast:license': {
        '#text': 'CC BY 4.0',
        '@url': 'https://creativecommons.org/licenses/by/4.0/',
      },
      'podcast:guid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
      'podcast:value': {
        '@type': 'lightning',
        '@method': 'keysend',
        '@suggested': 0.00000005,
        'podcast:valuerecipient': {
          '@type': 'node',
          '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
          '@split': 100,
        },
      },
      'podcast:medium': 'podcast',
      'podcast:images': {
        '@srcset': 'image-1x.jpg 1x, image-2x.jpg 2x',
      },
      'podcast:liveitem': [
        {
          '@status': 'live',
          '@start': '2023-06-15T15:00:00Z',
          '@end': '2023-06-15T16:00:00Z',
          'podcast:contentlink': {
            '@href': 'https://example.com/live',
            '#text': 'Watch live',
          },
        },
      ],
      'podcast:block': [
        {
          '#text': 'yes',
          '@id': 'spotify',
        },
      ],
      'podcast:socialinteract': [
        {
          '@uri': 'https://example.com/comments',
          '@protocol': 'activitypub',
        },
      ],
      'podcast:txt': [
        {
          '#text': 'Additional podcast information',
          '@purpose': 'description',
        },
      ],
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
          '@feedurl': 'https://example.com/feed2.xml',
        },
      ],
      'podcast:podroll': {
        'podcast:remoteitem': [
          {
            '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
            '@feedurl': 'https://example.com/feed1.xml',
          },
          {
            '@feedguid': 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
            '@feedurl': 'https://example.com/feed2.xml',
          },
        ],
      },
      'podcast:updatefrequency': {
        '#text': 'Weekly on Mondays',
        '@complete': 'true',
      },
      'podcast:podping': {
        '@usespodping': 'true',
      },
    }

    expect(retrieveFeed(value)).toEqual(expectedFull)
  })

  it('should parse a complete feed with all podcast namespace elements (with array of values)', () => {
    const value = {
      'podcast:locked': [
        {
          '#text': 'yes',
          '@owner': 'Example Podcaster',
        },
      ],
      'podcast:funding': [
        {
          '@url': 'https://example.com/donate',
          '#text': 'Support the show',
        },
      ],
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
          '@img': 'https://example.com/janedoe.jpg',
        },
      ],
      'podcast:location': [
        {
          '#text': 'San Francisco, CA',
          '@geo': '37.7749,-122.4194',
        },
      ],
      'podcast:trailer': [
        {
          '#text': 'Season 2 Trailer',
          '@url': 'https://example.com/trailer.mp3',
          '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
          '@length': 12345678,
          '@type': 'audio/mpeg',
        },
      ],
      'podcast:license': [
        {
          '#text': 'CC BY 4.0',
          '@url': 'https://creativecommons.org/licenses/by/4.0/',
        },
      ],
      'podcast:guid': ['urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd'],
      'podcast:value': [
        {
          '@type': 'lightning',
          '@method': 'keysend',
          '@suggested': 0.00000005,
          'podcast:valuerecipient': {
            '@type': 'node',
            '@address': '02d5c1bf8b940dc9cadca86d1b0a3c37fbe39cee4c7e839e33bef9174531d27f52',
            '@split': 100,
          },
        },
      ],
      'podcast:medium': ['podcast'],
      'podcast:images': [
        {
          '@srcset': 'image-1x.jpg 1x, image-2x.jpg 2x',
        },
      ],
      'podcast:liveitem': [
        {
          '@status': 'live',
          '@start': '2023-06-15T15:00:00Z',
          '@end': '2023-06-15T16:00:00Z',
          'podcast:contentlink': {
            '@href': 'https://example.com/live',
            '#text': 'Watch live',
          },
        },
      ],
      'podcast:block': [
        {
          '#text': 'yes',
          '@id': 'spotify',
        },
      ],
      'podcast:socialinteract': [
        {
          '@uri': 'https://example.com/comments',
          '@protocol': 'activitypub',
        },
      ],
      'podcast:txt': [
        {
          '#text': 'Additional podcast information',
          '@purpose': 'description',
        },
      ],
      'podcast:remoteitem': [
        {
          '@feedguid': 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
          '@feedurl': 'https://example.com/feed2.xml',
        },
      ],
      'podcast:podroll': [
        {
          'podcast:remoteitem': [
            {
              '@feedguid': 'urn:uuid:fdafc891-1b24-59de-85bc-a41f6fad5dbd',
              '@feedurl': 'https://example.com/feed1.xml',
            },
            {
              '@feedguid': 'urn:uuid:8eb78004-d85a-51dc-9126-e291618ca9ae',
              '@feedurl': 'https://example.com/feed2.xml',
            },
          ],
        },
      ],
      'podcast:updatefrequency': [
        {
          '#text': 'Weekly on Mondays',
          '@complete': 'true',
        },
      ],
      'podcast:podping': [
        {
          '@usespodping': 'true',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expectedFull)
  })

  it('should parse feed with single funding element', () => {
    const value = {
      'podcast:funding': {
        '@url': 'https://example.com/donate',
        '#text': 'Support the show',
      },
    }
    const expected = {
      fundings: [
        {
          url: 'https://example.com/donate',
          display: 'Support the show',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should parse feed with multiple funding elements', () => {
    const value = {
      'podcast:funding': [
        {
          '@url': 'https://example.com/donate',
          '#text': 'Support the show',
        },
        {
          '@url': 'https://example.com/patreon',
          '#text': 'Join our Patreon',
        },
      ],
    }
    const expected = {
      fundings: [
        {
          url: 'https://example.com/donate',
          display: 'Support the show',
        },
        {
          url: 'https://example.com/patreon',
          display: 'Join our Patreon',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should include all funding elements including partial ones', () => {
    const value = {
      'podcast:funding': [
        {
          '@url': 'https://example.com/donate',
          '#text': 'Support the show',
        },
        {
          '#text': 'Partial funding', // Missing url.
        },
      ],
    }
    const expected = {
      fundings: [
        {
          url: 'https://example.com/donate',
          display: 'Support the show',
        },
        {
          display: 'Partial funding',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should include all elements including partial ones', () => {
    const value = {
      'podcast:locked': {
        '#text': 'yes',
        '@owner': 'Example Podcaster',
      },
      'podcast:funding': [
        {
          '@url': 'https://example.com/donate',
          '#text': 'Support the show',
        },
        {
          '#text': 'Invalid funding', // Missing url.
        },
      ],
      'podcast:person': [
        {
          '#text': 'Jane Doe',
          '@role': 'host',
        },
        {
          '@role': 'guest', // Missing name.
        },
      ],
    }
    const expected = {
      locked: {
        value: true,
        owner: 'Example Podcaster',
      },
      fundings: [
        {
          url: 'https://example.com/donate',
          display: 'Support the show',
        },
        {
          display: 'Invalid funding',
        },
      ],
      persons: [
        {
          display: 'Jane Doe',
          role: 'host',
        },
        {
          role: 'guest',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      'podcast:locked': {
        '#text': 'true',
        '@owner': 123,
      },
      'podcast:trailer': {
        '#text': 456,
        '@url': 'https://example.com/trailer.mp3',
        '@pubdate': 'Tue, 10 Jan 2023 12:00:00 GMT',
        '@length': '12345678',
      },
      'podcast:medium': 789,
    }
    const expected = {
      locked: {
        value: true,
        owner: '123',
      },
      trailers: [
        {
          display: '456',
          url: 'https://example.com/trailer.mp3',
          pubDate: 'Tue, 10 Jan 2023 12:00:00 GMT',
          length: 12345678,
        },
      ],
      medium: '789',
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(retrieveFeed(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(retrieveFeed('not an object')).toBeUndefined()
    expect(retrieveFeed(undefined)).toBeUndefined()
    expect(retrieveFeed(null)).toBeUndefined()
    expect(retrieveFeed([])).toBeUndefined()
    expect(retrieveFeed(123)).toBeUndefined()
  })

  it('should include all parsed properties even if partial', () => {
    const value = {
      'podcast:funding': {
        '#text': 'Support the show', // Missing url.
      },
      'podcast:person': {
        '@role': 'host', // Missing display.
      },
    }
    const expected = {
      fundings: [
        {
          display: 'Support the show',
        },
      ],
      persons: [
        {
          role: 'host',
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should parse liveItem with multiple contentLinks', () => {
    const value = {
      'podcast:liveitem': {
        '@status': 'live',
        '@start': '2023-06-15T15:00:00Z',
        'podcast:contentlink': [
          { '@href': 'https://example.com/live', '#text': 'Watch live' },
          { '@href': 'https://youtube.com/live', '#text': 'Watch on YouTube' },
        ],
      },
    }
    const expected = {
      liveItems: [
        {
          status: 'live',
          start: '2023-06-15T15:00:00Z',
          contentLinks: [
            { href: 'https://example.com/live', display: 'Watch live' },
            { href: 'https://youtube.com/live', display: 'Watch on YouTube' },
          ],
        },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })

  it('should parse multiple liveItems', () => {
    const value = {
      'podcast:liveitem': [
        { '@status': 'pending', '@start': '2023-06-15T15:00:00Z' },
        { '@status': 'live', '@start': '2023-06-16T15:00:00Z' },
      ],
    }
    const expected = {
      liveItems: [
        { status: 'pending', start: '2023-06-15T15:00:00Z' },
        { status: 'live', start: '2023-06-16T15:00:00Z' },
      ],
    }

    expect(retrieveFeed(value)).toEqual(expected)
  })
})
