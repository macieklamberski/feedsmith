import { describe, expect, it } from 'bun:test'
import {
  parseBox,
  parseCircle,
  parseLatLngPairs,
  parseLine,
  parsePoint,
  parsePolygon,
  parseWhere,
  retrieveItemOrFeed,
} from './utils.js'

describe('parseLatLngPairs', () => {
  it('should parse a valid string with a exactly 1 lat/lng pair', () => {
    const value = '45.256 -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { min: 1, max: 1 })).toEqual(expected)
  })

  it('should parse a valid string with exactly 3 lat/lng pairs', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12'
    const expected = [
      { lat: 45.256, lng: -71.92 },
      { lat: 37.8, lng: -122.41 },
      { lat: 51.5, lng: -0.12 },
    ]

    expect(parseLatLngPairs(value, { min: 3, max: 3 })).toEqual(expected)
  })

  it('should parse a valid string with exactly 3 lat/lng pairs and varied spacing', () => {
    const value = '45.256  -71.92\t37.8 -122.41    51.5 -0.12'
    const expected = [
      { lat: 45.256, lng: -71.92 },
      { lat: 37.8, lng: -122.41 },
      { lat: 51.5, lng: -0.12 },
    ]

    expect(parseLatLngPairs(value, { min: 3, max: 3 })).toEqual(expected)
  })

  it('should parse a valid string with comma separators', () => {
    const value = '45.256,-71.92,37.8,-122.41'
    const expected = [
      { lat: 45.256, lng: -71.92 },
      { lat: 37.8, lng: -122.41 },
    ]

    expect(parseLatLngPairs(value)).toEqual(expected)
  })

  it('should parse a valid string with comma and space separators', () => {
    const value = '45.256, -71.92, 37.8, -122.41'
    const expected = [
      { lat: 45.256, lng: -71.92 },
      { lat: 37.8, lng: -122.41 },
    ]

    expect(parseLatLngPairs(value)).toEqual(expected)
  })

  it('should parse a valid string wrapped in whitespace and newlines', () => {
    const value = '\n      45.256 -71.92 37.8 -122.41\n    '
    const expected = [
      { lat: 45.256, lng: -71.92 },
      { lat: 37.8, lng: -122.41 },
    ]

    expect(parseLatLngPairs(value, { min: 2, max: 2 })).toEqual(expected)
  })

  it('should return undefined for whitespace-only strings', () => {
    const value = '   \n\t '

    expect(parseLatLngPairs(value)).toBeUndefined()
  })

  it('should parse a CDATA-wrapped string', () => {
    const value = '<![CDATA[45.256 -71.92]]>'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { min: 1, max: 1 })).toEqual(expected)
  })

  it('should parse a string with an XML comment between the coordinates', () => {
    const value = '45.256 <!-- longitude --> -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { min: 1, max: 1 })).toEqual(expected)
  })

  it('should parse a valid string with a ranging lat/lng pairs', () => {
    const value = '45.256 -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { min: 1, max: 4 })).toEqual(expected)
  })

  it('should parse a valid string with a required min lat/lng pairs', () => {
    const value = '45.256 -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { min: 1 })).toEqual(expected)
  })

  it('should parse a valid string with a required max lat/lng pairs', () => {
    const value = '45.256 -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value, { max: 1 })).toEqual(expected)
  })

  it('should return undefined if pairsCount does not match the actual number of pairs', () => {
    const value = '45.256 -71.92 37.8 -122.41'

    expect(parseLatLngPairs(value, { min: 3, max: 3 })).toBeUndefined()
  })

  it('should parse a valid string with a no lat/lng pairs count requirement', () => {
    const value = '45.256 -71.92'
    const expected = [{ lat: 45.256, lng: -71.92 }]

    expect(parseLatLngPairs(value)).toEqual(expected)
  })

  it('should return undefined if the number of coordinates is odd', () => {
    const value = '45.256 -71.92 37.8'

    expect(parseLatLngPairs(value)).toBeUndefined()
  })

  it('should return undefined for empty strings', () => {
    const value = ''

    expect(parseLatLngPairs(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLatLngPairs(undefined)).toBeUndefined()
    expect(parseLatLngPairs(null)).toBeUndefined()
    expect(parseLatLngPairs({})).toBeUndefined()
    expect(parseLatLngPairs([])).toBeUndefined()
  })

  it('should handle non-numeric coordinates', () => {
    const value = 'invalid 123 45.256 -71.92'

    expect(parseLatLngPairs(value)).toBeUndefined()
  })

  it('should handle a mix of valid and invalid coordinates', () => {
    const value = '45.256 -71.92 invalid text'

    expect(parseLatLngPairs(value)).toBeUndefined()
  })
})

describe('parsePoint', () => {
  it('should parse valid point string with space separator', () => {
    const value = '45.256 -71.92'
    const expected = {
      lat: 45.256,
      lng: -71.92,
    }

    expect(parsePoint(value)).toEqual(expected)
  })

  it('should parse point string with comma separator', () => {
    const value = '45.256,-71.92'
    const expected = {
      lat: 45.256,
      lng: -71.92,
    }

    expect(parsePoint(value)).toEqual(expected)
  })

  it('should parse point string with comma and space separator', () => {
    const value = '45.256, -71.92'
    const expected = {
      lat: 45.256,
      lng: -71.92,
    }

    expect(parsePoint(value)).toEqual(expected)
  })

  it('should parse point string indented on its own line', () => {
    const value = '\n      45.256 -71.92\n    '
    const expected = {
      lat: 45.256,
      lng: -71.92,
    }

    expect(parsePoint(value)).toEqual(expected)
  })

  it('should return undefined for invalid point format with too many coordinates', () => {
    const value = '45.256 -71.92 123.45'

    expect(parsePoint(value)).toBeUndefined()
  })

  it('should return undefined for invalid point format with too few coordinates', () => {
    const value = '45.256'

    expect(parsePoint(value)).toBeUndefined()
  })

  it('should return undefined for empty strings', () => {
    const value = ''

    expect(parsePoint(value)).toBeUndefined()
  })

  it('should handle non-numeric coordinates', () => {
    const value = 'invalid latitude'

    expect(parsePoint(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePoint(3)).toBeUndefined()
    expect(parsePoint(undefined)).toBeUndefined()
    expect(parsePoint(null)).toBeUndefined()
    expect(parsePoint({})).toBeUndefined()
    expect(parsePoint([])).toBeUndefined()
  })
})

describe('parseLine', () => {
  it('should parse a valid line with exactly 2 points', () => {
    const value = '45.256 -71.92 37.8 -122.41'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
      ],
    }

    expect(parseLine(value)).toEqual(expected)
  })

  it('should parse a valid line with more than 2 points', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
        { lat: 51.5, lng: -0.12 },
      ],
    }

    expect(parseLine(value)).toEqual(expected)
  })

  it('should parse a line with comma separators', () => {
    const value = '45.256,-71.92 37.8,-122.41'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
      ],
    }

    expect(parseLine(value)).toEqual(expected)
  })

  it('should handle a line with varied spacing', () => {
    const value = '45.256  -71.92\t37.8 -122.41'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
      ],
    }

    expect(parseLine(value)).toEqual(expected)
  })

  it('should handle non-numeric coordinates', () => {
    const value = '45.256 -71.92 invalid latitude'

    expect(parseLine(value)).toBeUndefined()
  })

  it('should return undefined if there are fewer than 2 points', () => {
    const value = '45.256 -71.92'

    expect(parseLine(value)).toBeUndefined()
  })

  it('should return undefined if the number of coordinates is odd', () => {
    const value = '45.256 -71.92 37.8'

    expect(parseLine(value)).toBeUndefined()
  })

  it('should return undefined for empty strings', () => {
    const value = ''

    expect(parseLine(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseLine(undefined)).toBeUndefined()
    expect(parseLine(null)).toBeUndefined()
    expect(parseLine({})).toBeUndefined()
    expect(parseLine([])).toBeUndefined()
  })
})

describe('parsePolygon', () => {
  it('should parse a valid polygon with exactly 4 points', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12 40.7 -74.0'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
        { lat: 51.5, lng: -0.12 },
        { lat: 40.7, lng: -74.0 },
      ],
    }

    expect(parsePolygon(value)).toEqual(expected)
  })

  it('should parse a valid polygon with more than 4 points', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12 40.7 -74.0 35.6 139.7'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
        { lat: 51.5, lng: -0.12 },
        { lat: 40.7, lng: -74.0 },
        { lat: 35.6, lng: 139.7 },
      ],
    }

    expect(parsePolygon(value)).toEqual(expected)
  })

  it('should parse a polygon with comma separators', () => {
    const value = '45.256,-71.92 37.8,-122.41 51.5,-0.12 40.7,-74.0'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
        { lat: 51.5, lng: -0.12 },
        { lat: 40.7, lng: -74.0 },
      ],
    }

    expect(parsePolygon(value)).toEqual(expected)
  })

  it('should handle a polygon with varied spacing', () => {
    const value = '45.256  -71.92\t37.8 -122.41    51.5 -0.12 40.7 -74.0'
    const expected = {
      points: [
        { lat: 45.256, lng: -71.92 },
        { lat: 37.8, lng: -122.41 },
        { lat: 51.5, lng: -0.12 },
        { lat: 40.7, lng: -74.0 },
      ],
    }

    expect(parsePolygon(value)).toEqual(expected)
  })

  it('should handle non-numeric coordinates', () => {
    const value = '45.256 -71.92 37.8 -122.41 invalid latitude -0.12'

    expect(parsePolygon(value)).toBeUndefined()
  })

  it('should return undefined if there are fewer than 4 points', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12'

    // This is three points, but the function requires at least 4.
    expect(parsePolygon(value)).toBeUndefined()
  })

  it('should return undefined if the number of coordinates is odd', () => {
    const value = '45.256 -71.92 37.8 -122.41 51.5 -0.12 40.7'

    expect(parsePolygon(value)).toBeUndefined()
  })

  it('should return undefined for empty strings', () => {
    const value = ''

    expect(parsePolygon(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parsePolygon(undefined)).toBeUndefined()
    expect(parsePolygon(null)).toBeUndefined()
    expect(parsePolygon({})).toBeUndefined()
    expect(parsePolygon([])).toBeUndefined()
  })
})

describe('parseBox', () => {
  it('should parse a valid box with exactly 2 points', () => {
    const value = '45.256 -71.92 51.5 -0.12'
    const expected = {
      lowerCorner: { lat: 45.256, lng: -71.92 },
      upperCorner: { lat: 51.5, lng: -0.12 },
    }

    expect(parseBox(value)).toEqual(expected)
  })

  it('should parse a box with comma separators', () => {
    const value = '45.256,-71.92 51.5,-0.12'
    const expected = {
      lowerCorner: { lat: 45.256, lng: -71.92 },
      upperCorner: { lat: 51.5, lng: -0.12 },
    }

    expect(parseBox(value)).toEqual(expected)
  })

  it('should handle a box with varied spacing', () => {
    const value = '45.256  -71.92\t51.5 -0.12'
    const expected = {
      lowerCorner: { lat: 45.256, lng: -71.92 },
      upperCorner: { lat: 51.5, lng: -0.12 },
    }

    expect(parseBox(value)).toEqual(expected)
  })

  it('should handle partial box objects with missing corners', () => {
    // This simulates a case where parseLatLngPairs returns valid points
    // but one of them has undefined coordinates.
    const value = '45.256 NaN 51.5 -0.12'

    expect(parseBox(value)).toBeUndefined()
  })

  it('should return undefined if there are not exactly 2 points', () => {
    const valueTooFew = '45.256 -71.92'
    const valueTooMany = '45.256 -71.92 51.5 -0.12 40.7 -74.0'

    expect(parseBox(valueTooFew)).toBeUndefined()
    expect(parseBox(valueTooMany)).toBeUndefined()
  })

  it('should return undefined if the number of coordinates is odd', () => {
    const value = '45.256 -71.92 51.5'

    expect(parseBox(value)).toBeUndefined()
  })

  it('should return undefined for empty strings', () => {
    const value = ''

    expect(parseBox(value)).toBeUndefined()
  })

  it('should handle non-numeric coordinates', () => {
    const value = '45.256 -71.92 invalid latitude'

    expect(parseBox(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseBox(undefined)).toBeUndefined()
    expect(parseBox(null)).toBeUndefined()
    expect(parseBox({})).toBeUndefined()
    expect(parseBox([])).toBeUndefined()
  })
})

describe('parseCircle', () => {
  it('should parse a circle with a center and a radius', () => {
    const value = '45.256 -71.92 500'
    const expected = {
      center: { lat: 45.256, lng: -71.92 },
      radius: 500,
    }

    expect(parseCircle(value)).toEqual(expected)
  })

  it('should parse a circle from an object with #text', () => {
    const value = { '#text': '45.256 -71.92 500' }
    const expected = {
      center: { lat: 45.256, lng: -71.92 },
      radius: 500,
    }

    expect(parseCircle(value)).toEqual(expected)
  })

  it('should parse a circle with a comma between the coordinates', () => {
    const value = '45.256,-71.92 500'
    const expected = {
      center: { lat: 45.256, lng: -71.92 },
      radius: 500,
    }

    expect(parseCircle(value)).toEqual(expected)
  })

  it('should handle varied spacing and surrounding whitespace', () => {
    const value = '  45.256\t-71.92   500\n'
    const expected = {
      center: { lat: 45.256, lng: -71.92 },
      radius: 500,
    }

    expect(parseCircle(value)).toEqual(expected)
  })

  it('should return undefined when the radius is missing', () => {
    const value = '45.256 -71.92'

    expect(parseCircle(value)).toBeUndefined()
  })

  it('should return undefined when there are more than three values', () => {
    const value = '45.256 -71.92 500 100'

    expect(parseCircle(value)).toBeUndefined()
  })

  it('should return undefined when a value is not a number', () => {
    const value = '45.256 -71.92 wide'

    expect(parseCircle(value)).toBeUndefined()
  })

  it('should return undefined for empty and whitespace-only strings', () => {
    expect(parseCircle('')).toBeUndefined()
    expect(parseCircle('   ')).toBeUndefined()
  })

  it('should return undefined for non-string inputs', () => {
    expect(parseCircle(undefined)).toBeUndefined()
    expect(parseCircle(null)).toBeUndefined()
    expect(parseCircle({})).toBeUndefined()
  })
})

describe('parseWhere', () => {
  it('should parse the GML geometry under gml', () => {
    const value = { 'gml:point': { 'gml:pos': '45.256 -71.92' } }
    const expected = {
      gml: {
        point: {
          pos: { lat: 45.256, lng: -71.92 },
        },
      },
    }

    expect(parseWhere(value)).toEqual(expected)
  })

  it('should return undefined when nothing inside is GML', () => {
    const value = { 'geo:point': { 'geo:pos': '45.256 -71.92' } }

    expect(parseWhere(value)).toBeUndefined()
  })

  it('should return undefined for empty and non-object inputs', () => {
    expect(parseWhere({})).toBeUndefined()
    expect(parseWhere('45.256 -71.92')).toBeUndefined()
    expect(parseWhere(undefined)).toBeUndefined()
  })
})

describe('retrieveItemOrFeed', () => {
  const expectedFull = {
    point: { lat: 45.256, lng: -71.92 },
    line: {
      points: [
        { lat: 45.256, lng: -110.45 },
        { lat: 46.46, lng: -109.48 },
        { lat: 43.84, lng: -109.86 },
      ],
    },
    polygon: {
      points: [
        { lat: 45.256, lng: -110.45 },
        { lat: 46.46, lng: -109.48 },
        { lat: 43.84, lng: -109.86 },
        { lat: 45.256, lng: -110.45 },
      ],
    },
    box: {
      lowerCorner: { lat: 42.943, lng: -71.032 },
      upperCorner: { lat: 43.039, lng: -69.856 },
    },
    circle: {
      center: { lat: 45.256, lng: -71.92 },
      radius: 250,
    },
    featureTypeTag: 'city',
    relationshipTag: 'is-centroid-of',
    featureName: 'Portland',
    elev: 63,
    floor: 2,
    radius: 500,
  }

  it('should parse a complete itemOrFeed with all GeoRSS properties (with #text)', () => {
    const value = {
      'georss:point': { '#text': '45.256 -71.92' },
      'georss:line': { '#text': '45.256 -110.45 46.46 -109.48 43.84 -109.86' },
      'georss:polygon': { '#text': '45.256 -110.45 46.46 -109.48 43.84 -109.86 45.256 -110.45' },
      'georss:box': { '#text': '42.943 -71.032 43.039 -69.856' },
      'georss:circle': { '#text': '45.256 -71.92 250' },
      'georss:featuretypetag': { '#text': 'city' },
      'georss:relationshiptag': { '#text': 'is-centroid-of' },
      'georss:featurename': { '#text': 'Portland' },
      'georss:elev': { '#text': '63' },
      'georss:floor': { '#text': '2' },
      'georss:radius': { '#text': '500' },
    }

    expect(retrieveItemOrFeed(value)).toEqual(expectedFull)
  })

  it('should parse a complete itemOrFeed with all GeoRSS properties (without #text)', () => {
    const value = {
      'georss:point': '45.256 -71.92',
      'georss:line': '45.256 -110.45 46.46 -109.48 43.84 -109.86',
      'georss:polygon': '45.256 -110.45 46.46 -109.48 43.84 -109.86 45.256 -110.45',
      'georss:box': '42.943 -71.032 43.039 -69.856',
      'georss:circle': '45.256 -71.92 250',
      'georss:featuretypetag': 'city',
      'georss:relationshiptag': 'is-centroid-of',
      'georss:featurename': 'Portland',
      'georss:elev': '63',
      'georss:floor': '2',
      'georss:radius': '500',
    }

    expect(retrieveItemOrFeed(value)).toEqual(expectedFull)
  })

  it('should parse a complete itemOrFeed with all GeoRSS properties (with array of values)', () => {
    const value = {
      'georss:point': ['45.256 -71.92'],
      'georss:line': ['45.256 -110.45 46.46 -109.48 43.84 -109.86'],
      'georss:polygon': ['45.256 -110.45 46.46 -109.48 43.84 -109.86 45.256 -110.45'],
      'georss:box': ['42.943 -71.032 43.039 -69.856'],
      'georss:circle': ['45.256 -71.92 250'],
      'georss:featuretypetag': ['city'],
      'georss:relationshiptag': ['is-centroid-of'],
      'georss:featurename': ['Portland'],
      'georss:elev': ['63'],
      'georss:floor': ['2'],
      'georss:radius': ['500'],
    }

    expect(retrieveItemOrFeed(value)).toEqual(expectedFull)
  })

  it('should parse itemOrFeed with only point property', () => {
    const value = {
      'georss:point': '45.256 -71.92',
    }
    const expected = {
      point: { lat: 45.256, lng: -71.92 },
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should parse itemOrFeed with only line property', () => {
    const value = {
      'georss:line': '45.256 -110.45 46.46 -109.48 43.84 -109.86',
    }
    const expected = {
      line: {
        points: [
          { lat: 45.256, lng: -110.45 },
          { lat: 46.46, lng: -109.48 },
          { lat: 43.84, lng: -109.86 },
        ],
      },
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should parse itemOrFeed with only polygon property', () => {
    const value = {
      'georss:polygon': '45.256 -110.45 46.46 -109.48 43.84 -109.86 45.256 -110.45',
    }
    const expected = {
      polygon: {
        points: [
          { lat: 45.256, lng: -110.45 },
          { lat: 46.46, lng: -109.48 },
          { lat: 43.84, lng: -109.86 },
          { lat: 45.256, lng: -110.45 },
        ],
      },
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should parse itemOrFeed with only box property', () => {
    const value = {
      'georss:box': '42.943 -71.032 43.039 -69.856',
    }
    const expected = {
      box: {
        lowerCorner: { lat: 42.943, lng: -71.032 },
        upperCorner: { lat: 43.039, lng: -69.856 },
      },
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should parse georss:where without copying its geometry into the simple fields', () => {
    const value = {
      'georss:where': { 'gml:point': { 'gml:pos': '45.256 -71.92' } },
      'georss:featurename': 'Portland',
    }
    const expected = {
      where: [
        {
          gml: {
            point: {
              pos: { lat: 45.256, lng: -71.92 },
            },
          },
        },
      ],
      featureName: 'Portland',
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should keep the simple element and georss:where side by side', () => {
    const value = {
      'georss:point': '45.256 -71.92',
      'georss:where': {
        'gml:point': { 'gml:pos': '51.5 -0.12' },
        'gml:envelope': {
          'gml:lowercorner': '42.943 -71.032',
          'gml:uppercorner': '43.039 -69.856',
        },
      },
    }
    const expected = {
      point: { lat: 45.256, lng: -71.92 },
      where: [
        {
          gml: {
            point: {
              pos: { lat: 51.5, lng: -0.12 },
            },
            envelope: {
              lowerCorner: { lat: 42.943, lng: -71.032 },
              upperCorner: { lat: 43.039, lng: -69.856 },
            },
          },
        },
      ],
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should keep the coordinate system of a geometry under where', () => {
    const value = {
      'georss:where': {
        'gml:point': {
          '@srsname': 'urn:ogc:def:crs:EPSG:9.0:26986',
          'gml:pos': '236750 900000',
        },
      },
    }
    const expected = {
      where: [
        {
          gml: {
            point: {
              srsName: 'urn:ogc:def:crs:EPSG:9.0:26986',
              pos: { lat: 236750, lng: 900000 },
            },
          },
        },
      ],
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should parse every georss:where', () => {
    const value = {
      'georss:where': [
        { 'gml:point': { 'gml:pos': '42.3453 -71.0565' } },
        {
          'gml:point': {
            '@srsname': 'urn:ogc:def:crs:EPSG:9.0:4979',
            '@srsdimension': '3',
            'gml:pos': '42.3453 -71.0565 45',
          },
        },
      ],
    }
    const expected = {
      where: [
        { gml: { point: { pos: { lat: 42.3453, lng: -71.0565 } } } },
        {
          gml: {
            point: {
              srsName: 'urn:ogc:def:crs:EPSG:9.0:4979',
              srsDimension: 3,
              pos: { lat: 42.3453, lng: -71.0565, alt: 45 },
            },
          },
        },
      ],
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should ignore elements inside georss:where that are not GML', () => {
    const value = {
      'georss:where': {
        'geo:point': { 'geo:pos': '40.823597 23.846565' },
      },
    }

    expect(retrieveItemOrFeed(value)).toBeUndefined()
  })

  it('should handle coercible number values', () => {
    const value = {
      'georss:elev': 63,
      'georss:floor': 2,
      'georss:radius': 500,
    }
    const expected = {
      elev: 63,
      floor: 2,
      radius: 500,
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should handle coercible string values', () => {
    const value = {
      'georss:featuretypetag': 123,
      'georss:relationshiptag': 456,
      'georss:featurename': 789,
    }
    const expected = {
      featureTypeTag: '123',
      relationshipTag: '456',
      featureName: '789',
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      'georss:point': '45.256 -71.92',
      'georss:featurename': 'Portland',
      'invalid:property': 'should be ignored',
      random: 'value',
    }
    const expected = {
      point: { lat: 45.256, lng: -71.92 },
      featureName: 'Portland',
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should handle null or undefined property values', () => {
    const value = {
      'georss:point': null,
      'georss:featurename': undefined,
      'georss:elev': '63',
    }
    const expected = {
      elev: 63,
    }

    expect(retrieveItemOrFeed(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(retrieveItemOrFeed(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      unrelated: 'property',
      random: 'value',
    }

    expect(retrieveItemOrFeed(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(retrieveItemOrFeed('not an object')).toBeUndefined()
    expect(retrieveItemOrFeed(undefined)).toBeUndefined()
    expect(retrieveItemOrFeed(null)).toBeUndefined()
    expect(retrieveItemOrFeed([])).toBeUndefined()
    expect(retrieveItemOrFeed(123)).toBeUndefined()
  })
})
