import { describe, expect, it } from 'bun:test'
import { type XMLBuilder, XMLParser } from 'fast-xml-parser'
import type { Nullish } from 'trousse'
import { namespacePrefixes, namespaceUris } from './config.js'
import type { ParseUtilExact } from './types.js'
import {
  createNamespaceResolver,
  detectNamespaces,
  generateBoolean,
  generateCdataString,
  generateCsvOf,
  generateNamespaceAttrs,
  generateNumber,
  generatePlainString,
  generateRdfResource,
  generateRfc822Date,
  generateRfc3339Date,
  generateTextOrCdataString,
  generateW3cdtfDate,
  generateXml,
  generateXmlStylesheet,
  generateXsdDate,
  generateYesNoBoolean,
  hasEntities,
  hasNamespaceDeclaration,
  isNonEmptyStringOrNumber,
  limitArray,
  parseArray,
  parseArrayOf,
  parseBoolean,
  parseCsvOf,
  parseDate,
  parseJsonObject,
  parseNumber,
  parseSingular,
  parseSingularOf,
  parseString,
  parseVerbatimString,
  parseYesNoBoolean,
  retrieveRdfResourceOrText,
  retrieveText,
  trimArray,
} from './utils.js'

type ItemGroup = {
  items: Array<number>
}

describe('isNonEmptyStringOrNumber', () => {
  it('should return true for non-empty strings', () => {
    expect(isNonEmptyStringOrNumber('hello')).toBe(true)
    expect(isNonEmptyStringOrNumber('0')).toBe(true)
    expect(isNonEmptyStringOrNumber('undefined')).toBe(true)
    expect(isNonEmptyStringOrNumber('null')).toBe(true)
  })

  it('should return false for empty strings', () => {
    expect(isNonEmptyStringOrNumber('')).toBe(false)
    expect(isNonEmptyStringOrNumber(' ')).toBe(false)
  })

  it('should return true for numbers (including zero and negative numbers)', () => {
    expect(isNonEmptyStringOrNumber(42)).toBe(true)
    expect(isNonEmptyStringOrNumber(0)).toBe(true)
    expect(isNonEmptyStringOrNumber(-10)).toBe(true)
    expect(isNonEmptyStringOrNumber(3.14)).toBe(true)
    expect(isNonEmptyStringOrNumber(Number.POSITIVE_INFINITY)).toBe(true)
    expect(isNonEmptyStringOrNumber(Number.NaN)).toBe(true)
  })

  it('should handle edge cases', () => {
    // biome-ignore lint/style/useConsistentBuiltinInstantiation: It's for testing purposes.
    const stringObject = new String('hello')
    // biome-ignore lint/style/useConsistentBuiltinInstantiation: It's for testing purposes.
    const numberObject = new Number(42)

    expect(isNonEmptyStringOrNumber(stringObject)).toBe(false)
    expect(isNonEmptyStringOrNumber(numberObject)).toBe(false)
  })

  it('should return false for arrays', () => {
    expect(isNonEmptyStringOrNumber([])).toBe(false)
    expect(isNonEmptyStringOrNumber([1, 2, 3])).toBe(false)
    expect(isNonEmptyStringOrNumber(['hello'])).toBe(false)
  })

  it('should return false for objects', () => {
    expect(isNonEmptyStringOrNumber({})).toBe(false)
    expect(isNonEmptyStringOrNumber({ key: 'value' })).toBe(false)
    expect(isNonEmptyStringOrNumber(new Date())).toBe(false)
  })

  it('should return false for null and undefined', () => {
    expect(isNonEmptyStringOrNumber(null)).toBe(false)
    expect(isNonEmptyStringOrNumber(undefined)).toBe(false)
  })

  it('should return false for booleans', () => {
    expect(isNonEmptyStringOrNumber(true)).toBe(false)
    expect(isNonEmptyStringOrNumber(false)).toBe(false)
  })

  it('should return false for functions', () => {
    expect(isNonEmptyStringOrNumber(() => {})).toBe(false)
    // biome-ignore lint/complexity/useArrowFunction: It's for testing purposes.
    expect(isNonEmptyStringOrNumber(function () {})).toBe(false)
  })

  it('should return false for symbols', () => {
    expect(isNonEmptyStringOrNumber(Symbol('test'))).toBe(false)
  })

  it('should return false for BigInt', () => {
    expect(isNonEmptyStringOrNumber(BigInt(123))).toBe(false)
  })
})

describe('retrieveText', () => {
  it('should extract #text property when present', () => {
    const value = { '#text': 'Hello world' }

    expect(retrieveText(value)).toBe('Hello world')
  })

  it('should return the original value when #text property is not present', () => {
    const value = { title: 'Example Title' }

    expect(retrieveText(value)).toEqual(value)
  })

  it('should return #text property even if it has falsy value (except null/undefined)', () => {
    expect(retrieveText({ '#text': '' })).toBe('')
    expect(retrieveText({ '#text': 0 })).toBe(0)
    expect(retrieveText({ '#text': false })).toBe(false)
  })

  it('should return original value when #text property is null or undefined', () => {
    const valueWithNullText = {
      '#text': null,
      other: 'property',
    }
    const valueWithUndefinedText = {
      '#text': undefined,
      other: 'property',
    }

    expect(retrieveText(valueWithNullText)).toEqual(valueWithNullText)
    expect(retrieveText(valueWithUndefinedText)).toEqual(valueWithUndefinedText)
  })

  it('should handle nested structures correctly', () => {
    const nestedObject = { '#text': { nested: 'value' } }
    const nestedArray = { '#text': [1, 2, 3] }

    expect(retrieveText(nestedObject)).toEqual({ nested: 'value' })
    expect(retrieveText(nestedArray)).toEqual([1, 2, 3])
  })

  it('should work with arrays', () => {
    const array = [1, 2, 3]

    expect(retrieveText(array)).toEqual(array)
  })

  it('should work with dates', () => {
    const date = new Date()

    expect(retrieveText(date)).toEqual(date)
  })

  it('should work with functions', () => {
    const func = () => {}

    expect(retrieveText(func)).toBe(func)
  })

  it('should handle object with only #text property', () => {
    const value = { '#text': 'Text only' }

    expect(retrieveText(value)).toBe('Text only')
  })

  it('should handle object with #text property among others', () => {
    const value = {
      '#text': 'Main text',
      title: 'Title',
      count: 42,
    }

    expect(retrieveText(value)).toBe('Main text')
  })

  it('should return primitive values as is', () => {
    expect(retrieveText('string value')).toBe('string value')
    expect(retrieveText(42)).toBe(42)
    expect(retrieveText(true)).toBe(true)
    expect(retrieveText(false)).toBe(false)
  })

  it('should handle null and undefined correctly', () => {
    expect(retrieveText(null)).toBeNull()
    expect(retrieveText(undefined)).toBeUndefined()
  })
})

describe('retrieveRdfResourceOrText', () => {
  describe('with parseString', () => {
    it('should parse direct string value', () => {
      const value = 'https://creativecommons.org/licenses/by/4.0/'
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should extract value from @rdf:resource attribute', () => {
      const value = {
        '@rdf:resource': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should extract value from #text property', () => {
      const value = {
        '#text': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should handle HTML entities in @rdf:resource', () => {
      const value = {
        '@rdf:resource': 'https://example.com?foo=bar&amp;baz=qux',
      }
      const expected = 'https://example.com?foo=bar&baz=qux'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should handle HTML entities in #text', () => {
      const value = {
        '#text': 'https://example.com?foo=bar&amp;baz=qux',
      }
      const expected = 'https://example.com?foo=bar&baz=qux'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should handle CDATA sections in @rdf:resource', () => {
      const value = {
        '@rdf:resource': '<![CDATA[https://creativecommons.org/licenses/by/4.0/]]>',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should handle CDATA sections in #text', () => {
      const value = {
        '#text': '<![CDATA[https://creativecommons.org/licenses/by/4.0/]]>',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should prefer @rdf:resource over #text when both present', () => {
      const value = {
        '@rdf:resource': 'https://creativecommons.org/licenses/by/4.0/',
        '#text': 'https://example.com/other-license',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should fall back to #text when @rdf:resource is empty', () => {
      const value = {
        '@rdf:resource': '',
        '#text': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should fall back to #text when @rdf:resource is whitespace-only', () => {
      const value = {
        '@rdf:resource': '   ',
        '#text': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should return undefined for empty string', () => {
      expect(retrieveRdfResourceOrText('', parseString)).toBeUndefined()
    })

    it('should return undefined for whitespace-only string', () => {
      expect(retrieveRdfResourceOrText('   ', parseString)).toBeUndefined()
    })

    it('should return undefined for null', () => {
      expect(retrieveRdfResourceOrText(null, parseString)).toBeUndefined()
    })

    it('should return undefined for undefined', () => {
      expect(retrieveRdfResourceOrText(undefined, parseString)).toBeUndefined()
    })

    it('should return undefined for empty object', () => {
      expect(retrieveRdfResourceOrText({}, parseString)).toBeUndefined()
    })

    it('should return undefined when both @rdf:resource and #text are empty', () => {
      const value = {
        '@rdf:resource': '',
        '#text': '',
      }

      expect(retrieveRdfResourceOrText(value, parseString)).toBeUndefined()
    })

    it('should handle object without @rdf:resource or #text', () => {
      const value = {
        otherProperty: 'some value',
      }

      expect(retrieveRdfResourceOrText(value, parseString)).toBeUndefined()
    })

    it('should trim whitespace from values', () => {
      const value = {
        '@rdf:resource': '  https://example.com/license  ',
      }
      const expected = 'https://example.com/license'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should extract value from @resource attribute', () => {
      const value = {
        '@resource': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should prefer @rdf:resource over @resource when both present', () => {
      const value = {
        '@rdf:resource': 'https://creativecommons.org/licenses/by/4.0/',
        '@resource': 'https://example.com/other-license',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should fall back to @resource when @rdf:resource is empty', () => {
      const value = {
        '@rdf:resource': '',
        '@resource': 'https://creativecommons.org/licenses/by/4.0/',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })

    it('should prefer @resource over #text when both present', () => {
      const value = {
        '@resource': 'https://creativecommons.org/licenses/by/4.0/',
        '#text': 'https://example.com/other-license',
      }
      const expected = 'https://creativecommons.org/licenses/by/4.0/'

      expect(retrieveRdfResourceOrText(value, parseString)).toBe(expected)
    })
  })

  describe('with parseNumber', () => {
    it('should parse number from @rdf:resource', () => {
      const value = {
        '@rdf:resource': '42',
      }

      expect(retrieveRdfResourceOrText(value, parseNumber)).toBe(42)
    })

    it('should parse number from #text', () => {
      const value = {
        '#text': '123.45',
      }

      expect(retrieveRdfResourceOrText(value, parseNumber)).toBe(123.45)
    })

    it('should return undefined for non-numeric @rdf:resource', () => {
      const value = {
        '@rdf:resource': 'not a number',
      }

      expect(retrieveRdfResourceOrText(value, parseNumber)).toBeUndefined()
    })

    it('should prefer @rdf:resource over #text for numbers', () => {
      const value = {
        '@rdf:resource': '42',
        '#text': '100',
      }

      expect(retrieveRdfResourceOrText(value, parseNumber)).toBe(42)
    })
  })

  describe('with custom parse function', () => {
    it('should apply custom parse logic', () => {
      const customParse = (value: unknown): string | undefined => {
        const parsed = parseString(value)
        if (!parsed) {
          return
        }

        return parsed.toUpperCase()
      }

      const value = {
        '@rdf:resource': 'hello world',
      }

      expect(retrieveRdfResourceOrText(value, customParse)).toBe('HELLO WORLD')
    })

    it('should handle parse function returning undefined', () => {
      const alwaysUndefined = (): undefined => undefined

      const value = {
        '@rdf:resource': 'test',
        '#text': 'fallback',
      }

      expect(retrieveRdfResourceOrText(value, alwaysUndefined)).toBeUndefined()
    })
  })
})

describe('trimArray', () => {
  it('should filter out null and undefined values', () => {
    expect(trimArray([1, null, 2, undefined, 3])).toEqual([1, 2, 3])
    expect(trimArray(['a', null, 'b', undefined])).toEqual(['a', 'b'])
  })

  it('should keep falsy values that are not null or undefined', () => {
    const value = [0, '', false, null, undefined, Number.NaN]
    const expected = [0, '', false, Number.NaN]

    expect(trimArray(value)).toEqual(expected)
  })

  it('should work with complex objects', () => {
    const value1 = { id: 1 }
    const value2 = { id: 2 }

    expect(trimArray([value1, null, value2, undefined])).toEqual([value1, value2])
  })

  it('should preserve the order of non-nullish elements', () => {
    const value = ['first', null, 'second', undefined, 'third']
    const expected = ['first', 'second', 'third']

    expect(trimArray(value)).toEqual(expected)
  })

  it('should handle mixed type arrays', () => {
    const value = [1, 'string', true, null, { key: 'value' }, undefined, []]
    const expected = [1, 'string', true, { key: 'value' }, []]

    expect(trimArray(value)).toEqual(expected)
  })

  it('should return undefined for empty arrays', () => {
    expect(trimArray([])).toBeUndefined()
  })

  it('should handle arrays with only nullish values', () => {
    expect(trimArray([null, undefined, null])).toBeUndefined()
  })

  it('should return undefined for non-array inputs', () => {
    expect(trimArray(undefined)).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(trimArray('not an array')).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(trimArray({ 0: 'first', 1: 'second' })).toBeUndefined()
    // @ts-expect-error: This is for testing purposes.
    expect(trimArray(42)).toBeUndefined()
  })

  describe('with parsing function', () => {
    it('should apply the parsing function to each element', () => {
      const value = [1, 2, 3]
      const expected = ['1', '2', '3']

      expect(trimArray(value, parseString)).toEqual(expected)
    })

    it('should filter out values that become null or undefined after parsing', () => {
      const value = [1, 2, 3, 4]
      const expected = [2, 4]
      const parseEvenNumbers = (item: number) => (item % 2 === 0 ? item : null)

      expect(trimArray(value, parseEvenNumbers)).toEqual(expected)
    })

    it('should handle type transformations', () => {
      const value = [1, 2, 3]
      const expected = [{ value: 1 }, { value: 2 }, { value: 3 }]
      const parseToObject = (item: number) => ({ value: item })

      expect(trimArray(value, parseToObject)).toEqual(expected)
    })

    it('should combine parsing and filtering of nullish values', () => {
      const value = [1, null, 2, undefined, 3]
      const expected = [2, 4, 6]
      const double = (item: Nullish<number>) => {
        return item !== null && item !== undefined ? item * 2 : item
      }

      expect(trimArray(value, double)).toEqual(expected)
    })

    it('should return undefined when parsing results in empty array', () => {
      const value = [1, 2, 3]
      const parseToAllNull = () => null

      expect(trimArray(value, parseToAllNull)).toBeUndefined()
    })

    it('should handle complex parsing logic', () => {
      const value = ['a', 3, 'b', 6, null, true]
      const expected = ['A', 'B', 12, true]
      const parseWithConditions = (item: unknown) => {
        if (typeof item === 'string') {
          return item.toUpperCase()
        }

        if (typeof item === 'number' && item > 5) {
          return item * 2
        }

        if (typeof item === 'number') {
          return
        }

        return item
      }

      expect(trimArray(value, parseWithConditions)).toEqual(expected)
    })

    it('should handle nested data structures with parsing', () => {
      const value = [{ items: [1, 2] }, { items: [3, 4] }]
      const expected = [1, 3]
      const extractFirstItem = (obj: ItemGroup) => {
        return obj.items && obj.items.length > 0 ? obj.items[0] : null
      }

      expect(trimArray(value, extractFirstItem)).toEqual(expected)
    })
  })
})

describe('hasEntities', () => {
  it('should detect basic HTML entities', () => {
    expect(hasEntities('This contains &lt;')).toBe(true)
    expect(hasEntities('This contains &gt;')).toBe(true)
    expect(hasEntities('This contains &amp;')).toBe(true)
    expect(hasEntities('This contains &quot;')).toBe(true)
    expect(hasEntities('This contains &apos;')).toBe(true)
  })

  it('should detect named HTML entities', () => {
    expect(hasEntities('This contains &copy;')).toBe(true)
    expect(hasEntities('This contains &reg;')).toBe(true)
    expect(hasEntities('This contains &euro;')).toBe(true)
    expect(hasEntities('This contains &trade;')).toBe(true)
    expect(hasEntities('This contains &nbsp;')).toBe(true)
  })

  it('should detect numeric HTML entities', () => {
    expect(hasEntities('This contains &#169;')).toBe(true)
    expect(hasEntities('This contains &#8364;')).toBe(true)
    expect(hasEntities('This contains &#x00A9;')).toBe(true)
    expect(hasEntities('This contains &#x20AC;')).toBe(true)
  })

  it('should detect multiple entities in the same string', () => {
    expect(hasEntities('This &lt;tag&gt; has multiple &amp; entities')).toBe(true)
    expect(hasEntities('Copyright &copy; 2023, &reg; trademark')).toBe(true)
  })

  it('should detect entities in different positions', () => {
    expect(hasEntities('&lt;p&gt;At the beginning')).toBe(true)
    expect(hasEntities('In the middle &amp; of the string')).toBe(true)
    expect(hasEntities('At the end &gt;')).toBe(true)
  })

  it('should detect nested entities', () => {
    expect(hasEntities('This contains &amp;lt;')).toBe(true)
    expect(hasEntities('Complex &amp;amp; nested entities')).toBe(true)
  })

  it('should detect XML entities', () => {
    expect(hasEntities('<tag attribute="&apos;value&apos;">')).toBe(true)
    expect(hasEntities('<![CDATA[content with &lt; entity]]>')).toBe(true)
  })

  it('should return false when no entities are present', () => {
    expect(hasEntities('This string has no entities')).toBe(false)
    expect(hasEntities('Plain <tag> without entities')).toBe(false)
    expect(hasEntities('Regular & ampersand')).toBe(false)
    expect(hasEntities('Symbol ; semicolon')).toBe(false)
  })

  it('should handle strings with ampersand but no semicolon', () => {
    expect(hasEntities('This & that')).toBe(false)
    expect(hasEntities('Company & Co.')).toBe(false)
    expect(hasEntities('A&B Corporation')).toBe(false)
  })

  it('should handle strings with semicolon but no ampersand', () => {
    expect(hasEntities('This; that')).toBe(false)
    expect(hasEntities('List: item1; item2; item3')).toBe(false)
  })

  it('should return false for unusual cases', () => {
    expect(hasEntities('& amp;')).toBe(true)
    expect(hasEntities('&amp')).toBe(false)
    expect(hasEntities('')).toBe(false)
  })

  it('should handle cases that might produce false positives', () => {
    expect(hasEntities('Fish & Chips; best in town')).toBe(true)
    expect(hasEntities('Salt & pepper; sugar & spice')).toBe(true)
  })
})

describe('parseString', () => {
  it('should handle non-empty string', () => {
    const value = 'javascript'

    expect(parseString(value)).toEqual(value)
  })

  it('should handle entities #1: no CDATA', () => {
    const value =
      'Testing &lt;b&gt;bold text&lt;/b&gt; and &lt;i&gt;italic text&lt;/i&gt; with &amp;amp; ampersand, &amp;quot; quotes, &amp;apos; apostrophe and &amp;nbsp; non-breaking space.'
    const expected =
      'Testing <b>bold text</b> and <i>italic text</i> with &amp; ampersand, &quot; quotes, &apos; apostrophe and &nbsp; non-breaking space.'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #2: with CDATA', () => {
    const value =
      '<![CDATA[Testing <b>bold text</b> and <i>italic text</i> with &amp; ampersand, &quot; quotes, &apos; apostrophe and &nbsp; non-breaking space.]]>'
    const expected =
      'Testing <b>bold text</b> and <i>italic text</i> with &amp; ampersand, &quot; quotes, &apos; apostrophe and &nbsp; non-breaking space.'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #3: no CDATA', () => {
    const value =
      'Special chars: &amp;lt; &amp;gt; &amp;euro; € &amp;copy; © &amp;reg; ® &amp;pound; £ &amp;yen; ¥'
    const expected = 'Special chars: &lt; &gt; &euro; € &copy; © &reg; ® &pound; £ &yen; ¥'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #4: with CDATA', () => {
    const value = '<![CDATA[Special chars: &lt; &gt; &euro; € &copy; © &reg; ® &pound; £ &yen; ¥]]>'
    const expected = 'Special chars: &lt; &gt; &euro; € &copy; © &reg; ® &pound; £ &yen; ¥'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #5: no CDATA', () => {
    const value =
      'Numeric entities: &amp;#169; &#169; &amp;#8364; &#8364; &amp;#8482; &#8482; &amp;#x2122; &#x2122;'
    const expected = 'Numeric entities: &#169; © &#8364; € &#8482; ™ &#x2122; ™'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #6: with CDATA', () => {
    const value = '<![CDATA[Numeric entities: &#169; &#8364; &#8482; &#x2122;]]>'
    const expected = 'Numeric entities: &#169; &#8364; &#8482; &#x2122;'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #7: no CDATA', () => {
    const value =
      '&lt;p&gt;HTML mixed with entities: &amp;copy; ©, &amp;reg; ®, &amp;#8364; € and &lt;a href=&quot;https://example.com?param1=value1&amp;param2=value2&quot;&gt;URL with ampersand&lt;/a&gt;&lt;/p&gt;'
    const expected =
      '<p>HTML mixed with entities: &copy; ©, &reg; ®, &#8364; € and <a href="https://example.com?param1=value1&param2=value2">URL with ampersand</a></p>'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #8: with CDATA', () => {
    const value =
      '<![CDATA[<p>HTML mixed with entities: &copy; ©, &reg; ®, &#8364; € and <a href="https://example.com?param1=value1&param2=value2">URL with ampersand</a></p>]]>'
    const expected =
      '<p>HTML mixed with entities: &copy; ©, &reg; ®, &#8364; € and <a href="https://example.com?param1=value1&param2=value2">URL with ampersand</a></p>'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #9: no CDATA', () => {
    const value =
      '&lt;script&gt;function test() { if (x &lt; y &amp;&amp; z &gt; 0) { alert(&quot;Hello!&quot;); } }&lt;/script&gt;'
    const expected = '<script>function test() { if (x < y && z > 0) { alert("Hello!"); } }</script>'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #10: with CDATA', () => {
    const value =
      '<![CDATA[<script>function test() { if (x < y && z > 0) { alert("Hello!"); } }</script>]]>'
    const expected = '<script>function test() { if (x < y && z > 0) { alert("Hello!"); } }</script>'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #11: with mixed content', () => {
    const value = '&lt;prefix&gt;<![CDATA[&lt;cdata&gt;]]>&lt;suffix&gt;'
    const expected = '<prefix>&lt;cdata&gt;<suffix>'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle entities #12: with multiple CDATA blocks', () => {
    const value =
      'start &amp; <![CDATA[first &amp;]]> middle &amp; <![CDATA[second &amp;]]> end &amp;'
    const expected = 'start & first &amp; middle & second &amp; end &'

    expect(parseString(value)).toBe(expected)
  })

  it('should leave an unterminated entity name in a query string alone', () => {
    const value = 'https://example.com/?page=1&copy=2;mode=x'

    expect(parseString(value)).toBe(value)
  })

  it('should leave an unterminated entity name alone when a semicolon follows later', () => {
    const value = '?a=1&times=2;b &sect=3;c &not=4;d'

    expect(parseString(value)).toBe(value)
  })

  it('should leave an unknown entity name alone', () => {
    const value = 'testing &notit; entity'

    expect(parseString(value)).toBe(value)
  })

  it('should still decode terminated entities alongside an unterminated one', () => {
    const value = '?copy=1&amp;page=2;x &copy; &ndash; &#233;'
    const expected = '?copy=1&page=2;x © – é'

    expect(parseString(value)).toBe(expected)
  })

  it('should handle empty string in CDATA', () => {
    const value = '<![CDATA[        ]]>'

    expect(parseString(value)).toBeUndefined()
  })

  it('should trim string in CDATA', () => {
    const value = '<![CDATA[    test    ]]>'

    expect(parseString(value)).toBe('test')
  })

  it('should preserve brackets and code syntax inside CDATA', () => {
    const value =
      '<![CDATA[Testing CDATA with brackets: [This is in brackets] and <code>if (x > y) { doSomething(); }</code>]]>'
    const expected =
      'Testing CDATA with brackets: [This is in brackets] and <code>if (x > y) { doSomething(); }</code>'

    expect(parseString(value)).toBe(expected)
  })

  it('should preserve HTML entities inside CDATA (content:encoded scenario)', () => {
    const value = '<![CDATA[<p>Use <code>&lt;link rel="alternate"&gt;</code> in your HTML.</p>]]>'
    const expected = '<p>Use <code>&lt;link rel="alternate"&gt;</code> in your HTML.</p>'

    expect(parseString(value)).toBe(expected)
  })

  it('should decode only one layer of triple-escaped entities', () => {
    expect(parseString('&amp;amp;amp;')).toBe('&amp;amp;')
  })

  it('should handle mixed single and double escaped entities', () => {
    expect(parseString('&lt; and &amp;lt;')).toBe('< and &lt;')
  })

  it('should handle malformed CDATA without closing tag', () => {
    const value = '<![CDATA[content without closing tag'

    expect(parseString(value)).toBe('<![CDATA[content without closing tag')
  })

  it('should handle malformed CDATA without closing tag with entities', () => {
    const value = '<![CDATA[content &amp; more'

    expect(parseString(value)).toBe('<![CDATA[content & more')
  })

  it('should strip XML comments from text', () => {
    expect(parseString('Test<!-- hidden --> Feed')).toBe('Test Feed')
  })

  it('should strip multiple XML comments', () => {
    expect(parseString('A<!-- one -->B<!-- two -->C')).toBe('ABC')
  })

  it('should strip XML comment leaving only remaining text', () => {
    expect(parseString('<!-- full comment -->visible')).toBe('visible')
  })

  it('should return undefined when entire content is a comment', () => {
    expect(parseString('<!-- only comment -->')).toBeUndefined()
  })

  it('should handle malformed XML comment without closing tag', () => {
    expect(parseString('<!-- no closing tag')).toBe('<!-- no closing tag')
  })

  it('should strip XML comments and decode entities in remaining text', () => {
    expect(parseString('Hello<!-- comment --> &amp; World')).toBe('Hello & World')
  })

  it('should handle nested comment start marker inside comment', () => {
    expect(parseString('A<!-- first <!-- second -->B')).toBe('AB')
  })

  it('should handle extra closing comment marker as plain text', () => {
    expect(parseString('A<!-- comment --> -->B')).toBe('A -->B')
  })

  it('should strip XML comments alongside CDATA sections', () => {
    expect(parseString('<!-- comment --><![CDATA[content]]>')).toBe('content')
  })

  it('should strip comments outside CDATA but preserve comment markers inside', () => {
    expect(parseString('before<!-- remove --><![CDATA[<!-- keep -->]]>after')).toBe(
      'before<!-- keep -->after',
    )
  })

  it('should strip comments before malformed CDATA', () => {
    expect(parseString('before<!-- remove --><![CDATA[unterminated')).toBe(
      'before<![CDATA[unterminated',
    )
  })

  it('should ignore a CDATA start inside a comment', () => {
    const value = '<!-- <![CDATA[ --><!-- remove --><![CDATA[content]]>'
    const expected = 'content'

    expect(parseString(value)).toBe(expected)
  })

  it('should ignore a CDATA end inside a comment', () => {
    const value = '<!-- ]]> --><![CDATA[<!-- keep -->]]>'
    const expected = '<!-- keep -->'

    expect(parseString(value)).toBe(expected)
  })

  it('should ignore a CDATA end in the text before CDATA', () => {
    const value = 'before ]]> <![CDATA[<!-- keep -->]]>'
    const expected = 'before ]]> <!-- keep -->'

    expect(parseString(value)).toBe(expected)
  })

  it('should return number as string', () => {
    const value = 420

    expect(parseString(value)).toBe('420')
  })

  it('should return undefined for empty string', () => {
    expect(parseString('')).toBeUndefined()
  })

  it('should return undefined for whitespace-only string', () => {
    expect(parseString('     ')).toBeUndefined()
  })

  it('should return undefined for array', () => {
    expect(parseString(['javascript', { another: 'typescript' }])).toBeUndefined()
  })

  it('should return undefined for object', () => {
    expect(parseString({ name: 'javascript' })).toBeUndefined()
  })

  it('should return undefined for boolean', () => {
    expect(parseString(true)).toBeUndefined()
  })

  it('should return undefined for null', () => {
    expect(parseString(null)).toBeUndefined()
  })

  it('should return undefined for undefined', () => {
    expect(parseString(undefined)).toBeUndefined()
  })

  describe('XML spec compliance', () => {
    describe('entity references outside CDATA (XML §4.1)', () => {
      const cases = [
        { value: '&lt;', expected: '<', name: '&lt; to <' },
        { value: '&gt;', expected: '>', name: '&gt; to >' },
        { value: '&amp;', expected: '&', name: '&amp; to &' },
        { value: '&quot;', expected: '"', name: '&quot; to "' },
        { value: '&apos;', expected: "'", name: "&apos; to '" },
        { value: '&#169;', expected: '©', name: 'decimal char ref &#169; to ©' },
        { value: '&#x00A9;', expected: '©', name: 'hex char ref &#x00A9; to ©' },
      ]

      it.each(cases)('should decode $name', ({ value, expected }) => {
        expect(parseString(value)).toBe(expected)
      })
    })

    describe('single-decode behavior (no double-decoding)', () => {
      const cases = [
        { value: '&amp;lt;', expected: '&lt;', name: '&amp;lt; to &lt; (not <)' },
        { value: '&amp;amp;', expected: '&amp;', name: '&amp;amp; to &amp; (not &)' },
        { value: '&amp;#169;', expected: '&#169;', name: '&amp;#169; to &#169; (not ©)' },
        { value: '&amp;amp;amp;', expected: '&amp;amp;', name: 'triple-escaped &amp;amp;amp;' },
        { value: '&lt; and &amp;lt;', expected: '< and &lt;', name: 'mixed single and double' },
      ]

      it.each(cases)('should decode $name', ({ value, expected }) => {
        expect(parseString(value)).toBe(expected)
      })
    })

    describe('CDATA verbatim passthrough (XML §2.7)', () => {
      const cases = [
        { value: '<![CDATA[&lt;]]>', expected: '&lt;', name: '&lt; inside CDATA' },
        { value: '<![CDATA[&amp;]]>', expected: '&amp;', name: '&amp; inside CDATA' },
        { value: '<![CDATA[&#169;]]>', expected: '&#169;', name: '&#169; inside CDATA' },
        { value: '<![CDATA[<div>]]>', expected: '<div>', name: 'literal < inside CDATA' },
        { value: '<![CDATA[a && b]]>', expected: 'a && b', name: 'literal & inside CDATA' },
        {
          value: '<![CDATA[a <!-- b --> c]]>',
          expected: 'a <!-- b --> c',
          name: 'comment markers inside CDATA',
        },
        { value: '<![CDATA[]]]]>', expected: ']]', name: ']] inside CDATA (only ]]> ends it)' },
      ]

      it.each(cases)('should preserve $name', ({ value, expected }) => {
        expect(parseString(value)).toBe(expected)
      })
    })

    it('should scan long runs of comments and CDATA in linear time', () => {
      const cdata = '<![CDATA[x]]>'.repeat(100000)
      const comments = '<!--x-->'.repeat(100000)
      const malformed = '<![CDATA['.repeat(100000)
      const start = performance.now()

      expect(parseString(cdata)).toBe('x'.repeat(100000))
      expect(parseString(comments)).toBeUndefined()
      expect(parseString(malformed)).toBe(malformed)
      expect(performance.now() - start).toBeLessThan(1500)
    })

    describe('mixed content (CDATA + regular text)', () => {
      const cases = [
        {
          value: '&lt;a&gt;<![CDATA[&lt;b&gt;]]>&lt;c&gt;',
          expected: '<a>&lt;b&gt;<c>',
          name: 'decode outside, preserve inside',
        },
        {
          value: 'x &amp; <![CDATA[y &amp;]]> z &amp;',
          expected: 'x & y &amp; z &',
          name: '&amp; decoded outside, preserved inside',
        },
        {
          value: '<![CDATA[first]]><![CDATA[second]]>',
          expected: 'firstsecond',
          name: 'multiple CDATA blocks concatenate',
        },
        {
          value: '&lt;prefix&gt;<![CDATA[&lt;cdata&gt;]]>&lt;suffix&gt;',
          expected: '<prefix>&lt;cdata&gt;<suffix>',
          name: 'escaped tags outside, preserved inside',
        },
      ]

      it.each(cases)('should handle $name', ({ value, expected }) => {
        expect(parseString(value)).toBe(expected)
      })
    })

    describe('real-world feed examples', () => {
      const cases = [
        {
          value:
            '<![CDATA[<pre class="code-block"><code>&lt;div&gt;\n  &lt;a&gt;1&lt;/a&gt;\n&lt;/div&gt;</code></pre>]]>',
          expected:
            '<pre class="code-block"><code>&lt;div&gt;\n  &lt;a&gt;1&lt;/a&gt;\n&lt;/div&gt;</code></pre>',
          name: 'Tech blog: code block with escaped HTML inside CDATA',
        },
        {
          value:
            '&lt;p&gt;Everyone knows the &lt;code&gt;&amp;lt;input&amp;gt;&lt;/code&gt; element&lt;/p&gt;',
          expected: '<p>Everyone knows the <code>&lt;input&gt;</code> element</p>',
          name: 'HTML-tip: double-escaped code example without CDATA',
        },
        {
          value:
            '&lt;li&gt;&lt;code&gt;&amp;lt;bluesky-likes&amp;gt;&lt;/code&gt; — displays likes&lt;/li&gt;',
          expected: '<li><code>&lt;bluesky-likes&gt;</code> — displays likes</li>',
          name: 'Personal blog: double-escaped custom element',
        },
        {
          value:
            '<![CDATA[<p>Visit <a href="https://example.com?ref=podcast&amp;utm=rss">us</a></p>]]>',
          expected: '<p>Visit <a href="https://example.com?ref=podcast&amp;utm=rss">us</a></p>',
          name: 'Podcast: URL with &amp; in CDATA',
        },
        {
          value:
            '<![CDATA[<pre><code>&lt;Button onClick={() =&gt; alert()}&gt;Click&lt;/Button&gt;</code></pre>]]>',
          expected:
            '<pre><code>&lt;Button onClick={() =&gt; alert()}&gt;Click&lt;/Button&gt;</code></pre>',
          name: 'Programming blog: escaped JSX in CDATA',
        },
        {
          value: 'Learn about &amp;lt;template&amp;gt; and &amp;lt;slot&amp;gt; elements',
          expected: 'Learn about &lt;template&gt; and &lt;slot&gt; elements',
          name: 'CMS blog: double-encoded HTML tags',
        },
        {
          value: '<![CDATA[<p>Use <code>&lt;script type="module"&gt;</code> for ES modules</p>]]>',
          expected: '<p>Use <code>&lt;script type="module"&gt;</code> for ES modules</p>',
          name: 'Docs: multiple escaped script tags in CDATA',
        },
      ]

      it.each(cases)('should handle $name', ({ value, expected }) => {
        expect(parseString(value)).toBe(expected)
      })
    })
  })
})

describe('parseVerbatimString', () => {
  it('should return string as-is when no entities or comments are present', () => {
    const value = 'plain text'
    const expected = 'plain text'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should trim leading and trailing whitespace', () => {
    const value = '  hello  '
    const expected = 'hello'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should convert numbers to strings', () => {
    const value = 42
    const expected = '42'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should return undefined for empty string', () => {
    const value = ''

    expect(parseVerbatimString(value)).toBeUndefined()
  })

  it('should return undefined for whitespace-only string', () => {
    const value = '   '

    expect(parseVerbatimString(value)).toBeUndefined()
  })

  it('should return undefined for non-string non-number inputs', () => {
    expect(parseVerbatimString(null)).toBeUndefined()
    expect(parseVerbatimString(undefined)).toBeUndefined()
    expect(parseVerbatimString(true)).toBeUndefined()
    expect(parseVerbatimString({})).toBeUndefined()
    expect(parseVerbatimString([])).toBeUndefined()
  })

  it('should preserve XML entities (no entity decoding)', () => {
    const value = '&lt;p&gt;hello&lt;/p&gt; &amp; goodbye'
    const expected = '&lt;p&gt;hello&lt;/p&gt; &amp; goodbye'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should preserve HTML comment markers (no comment stripping)', () => {
    const value = 'before <!-- inline note --> after'
    const expected = 'before <!-- inline note --> after'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should preserve CDATA markers verbatim', () => {
    const value = '<![CDATA[raw <p>text</p>]]>'
    const expected = '<![CDATA[raw <p>text</p>]]>'

    expect(parseVerbatimString(value)).toBe(expected)
  })

  it('should preserve numeric character references', () => {
    const value = '&#60;tag&#62;'
    const expected = '&#60;tag&#62;'

    expect(parseVerbatimString(value)).toBe(expected)
  })
})

describe('parseNumber', () => {
  it('should handle array', () => {
    const value = ['javascript', { another: 'typescript' }]

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle object', () => {
    const value = { name: 'javascript' }

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle non-numeric string', () => {
    const value = 'javascript'

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle numeric string', () => {
    const value = '36.6'

    expect(parseNumber(value)).toBe(36.6)
  })

  it('should handle numeric string wrapped in CDATA', () => {
    const value = '<![CDATA[36.6]]>'

    expect(parseNumber(value)).toBe(36.6)
  })

  it('should handle non-numeric string wrapped in CDATA', () => {
    const value = '<![CDATA[javascript]]>'

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle empty string', () => {
    const value = ''

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should return number', () => {
    const value = 420

    expect(parseNumber(value)).toBe(value)
  })

  it('should return boolean', () => {
    const value = true

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should handle null', () => {
    const value = null

    expect(parseNumber(value)).toBeUndefined()
  })

  it('should return undefined for undefined input', () => {
    const value = undefined

    expect(parseNumber(value)).toBeUndefined()
  })
})

describe('parseBoolean', () => {
  it('should return boolean true', () => {
    const value = true

    expect(parseBoolean(value)).toBe(true)
  })

  it('should return boolean false', () => {
    const value = false

    expect(parseBoolean(value)).toBe(false)
  })

  it('should handle true string wrapped in CDATA', () => {
    const value = '<![CDATA[true]]>'

    expect(parseBoolean(value)).toBe(true)
  })

  it('should handle false string wrapped in CDATA', () => {
    const value = '<![CDATA[false]]>'

    expect(parseBoolean(value)).toBe(false)
  })

  it('should handle whitespace inside CDATA', () => {
    const value = '<![CDATA[ false ]]>'

    expect(parseBoolean(value)).toBe(false)
  })

  it('should handle true string', () => {
    const value = 'true'

    expect(parseBoolean(value)).toBe(true)
  })

  it('should handle false string', () => {
    const value = 'false'

    expect(parseBoolean(value)).toBe(false)
  })

  it('should handle case insensitive false string', () => {
    const value = 'FaLse'

    expect(parseBoolean(value)).toBe(false)
  })

  it('should handle values with whitespace around', () => {
    expect(parseBoolean(' true ')).toBe(true)
    expect(parseBoolean('\ttrue\t')).toBe(true)
    expect(parseBoolean('\nTRUE\n')).toBe(true)
    expect(parseBoolean(' \t\nTrUe\n\t ')).toBe(true)
    expect(parseBoolean(' false ')).toBe(false)
    expect(parseBoolean('\tfalse\t')).toBe(false)
    expect(parseBoolean('\nFALSE\n')).toBe(false)
    expect(parseBoolean(' \t\nFaLsE\n\t ')).toBe(false)
  })

  it('should handle non-boolean string', () => {
    const value = 'javascript'

    expect(parseBoolean(value)).toBeUndefined()
  })

  it('should return undefined for "yes" and "no" strings', () => {
    expect(parseBoolean('yes')).toBeUndefined()
    expect(parseBoolean('no')).toBeUndefined()
  })

  it('should return number', () => {
    const value = 420

    expect(parseBoolean(value)).toBeUndefined()
  })

  it('should handle array', () => {
    const value = ['javascript', { another: 'typescript' }]

    expect(parseBoolean(value)).toBeUndefined()
  })

  it('should handle object', () => {
    const value = { name: 'javascript' }

    expect(parseBoolean(value)).toBeUndefined()
  })

  it('should handle null', () => {
    const value = null

    expect(parseBoolean(value)).toBeUndefined()
  })

  it('should return undefined for undefined input', () => {
    const value = undefined

    expect(parseBoolean(value)).toBeUndefined()
  })
})

describe('parseYesNoBoolean', () => {
  it('should return boolean true', () => {
    const value = true

    expect(parseYesNoBoolean(value)).toBe(true)
  })

  it('should return boolean false', () => {
    const value = false

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle true string', () => {
    const value = 'true'

    expect(parseYesNoBoolean(value)).toBe(true)
  })

  it('should handle yes string wrapped in CDATA', () => {
    const value = '<![CDATA[yes]]>'

    expect(parseYesNoBoolean(value)).toBe(true)
  })

  it('should handle no string wrapped in CDATA', () => {
    const value = '<![CDATA[no]]>'

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle false string', () => {
    const value = 'false'

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle case insensitive false string', () => {
    const value = 'FaLse'

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle "yes" string as true', () => {
    const value = 'yes'

    expect(parseYesNoBoolean(value)).toBe(true)
  })

  it('should handle case insensitive "yes" string', () => {
    const value = 'YeS'

    expect(parseYesNoBoolean(value)).toBe(true)
  })

  it('should handle values with whitespace around', () => {
    expect(parseYesNoBoolean(' yes ')).toBe(true)
    expect(parseYesNoBoolean('\tyes\t')).toBe(true)
    expect(parseYesNoBoolean('\nYES\n')).toBe(true)
    expect(parseYesNoBoolean(' \t\nYeS\n\t ')).toBe(true)
    expect(parseYesNoBoolean(' true ')).toBe(true)
    expect(parseYesNoBoolean('\tfalse\t')).toBe(false)
    expect(parseYesNoBoolean(' no ')).toBe(false)
    expect(parseYesNoBoolean('\tNO\t')).toBe(false)
  })

  it('should handle "no" string as false', () => {
    const value = 'no'

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle non-"yes" strings as false', () => {
    const value = 'anything'

    expect(parseYesNoBoolean(value)).toBe(false)
  })

  it('should handle empty string as undefined', () => {
    const value = ''

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should handle string with only whitespace as undefined', () => {
    const value = '   '

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should return number as undefined', () => {
    const value = 420

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should handle array as undefined', () => {
    const value = ['javascript', { another: 'typescript' }]

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should handle object as undefined', () => {
    const value = { name: 'javascript' }

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should handle null as undefined', () => {
    const value = null

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })

  it('should handle undefined as undefined', () => {
    const value = undefined

    expect(parseYesNoBoolean(value)).toBeUndefined()
  })
})

describe('parseDate', () => {
  it('should handle valid date strings', () => {
    const value = '2023-03-15T12:00:00Z'
    const expected = '2023-03-15T12:00:00Z'

    expect(parseDate(value)).toBe(expected)
  })

  it('should handle date strings with entities', () => {
    const value = '2023-03-15T12:00:00&lt;test&gt;'
    const expected = '2023-03-15T12:00:00<test>'

    expect(parseDate(value)).toBe(expected)
  })

  it('should handle date strings wrapped in CDATA', () => {
    const value = '<![CDATA[2023-03-15T12:00:00Z]]>'
    const expected = '2023-03-15T12:00:00Z'

    expect(parseDate(value)).toBe(expected)
  })

  it('should handle number input by converting to string', () => {
    const value = 1679140800000

    expect(parseDate(value)).toBe('1679140800000')
  })

  it('should handle string with whitespace', () => {
    const value = '  2023-03-15T12:00:00Z  '
    const expected = '2023-03-15T12:00:00Z'

    expect(parseDate(value)).toBe(expected)
  })

  it('should handle empty string', () => {
    const value = ''

    expect(parseDate(value)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(parseDate(value)).toBeUndefined()
  })

  it('should return undefined for arrays', () => {
    const value = ['2023-03-15T12:00:00Z']

    expect(parseDate(value)).toBeUndefined()
  })

  it('should return undefined for objects', () => {
    const value = { date: '2023-03-15T12:00:00Z' }

    expect(parseDate(value)).toBeUndefined()
  })

  it('should return undefined for boolean', () => {
    const value = true

    expect(parseDate(value)).toBeUndefined()
  })

  it('should return undefined for null', () => {
    const value = null

    expect(parseDate(value)).toBeUndefined()
  })

  it('should return undefined for undefined', () => {
    const value = undefined

    expect(parseDate(value)).toBeUndefined()
  })

  it('should apply custom parseDateFn', () => {
    const value = '2023-03-15T12:00:00Z'
    const expected = new Date('2023-03-15T12:00:00Z')

    expect(parseDate(value, (raw) => new Date(raw))).toEqual(expected)
  })

  it('should apply custom parseDateFn returning number', () => {
    const value = '2023-03-15T12:00:00Z'
    const expected = 1678881600000

    expect(parseDate(value, (raw) => new Date(raw).getTime())).toBe(expected)
  })

  it('should return undefined when parseDateFn is provided but value is empty', () => {
    const value = ''

    expect(parseDate(value, (raw) => new Date(raw))).toBeUndefined()
  })

  it('should normalize value before passing to parseDateFn', () => {
    const value = '  2023-03-15T12:00:00Z  '
    const expected = new Date('2023-03-15T12:00:00Z')

    expect(parseDate(value, (raw) => new Date(raw))).toEqual(expected)
  })

  it('should propagate error when parseDateFn throws', () => {
    const value = 'invalid-date'
    const parseDateFn = () => {
      throw new Error('Parse failed')
    }
    const throwing = () => parseDate(value, parseDateFn)

    expect(throwing).toThrow('Parse failed')
  })
})

describe('generateBoolean', () => {
  it('should return true for boolean true', () => {
    const value = true

    expect(generateBoolean(value)).toBe(true)
  })

  it('should return false for boolean false', () => {
    const value = false

    expect(generateBoolean(value)).toBe(false)
  })

  it('should return undefined for undefined', () => {
    expect(generateBoolean(undefined)).toBeUndefined()
  })
})

describe('generateYesNoBoolean', () => {
  it('should return "yes" for boolean true', () => {
    const value = true

    expect(generateYesNoBoolean(value)).toBe('yes')
  })

  it('should return "no" for boolean false', () => {
    const value = false

    expect(generateYesNoBoolean(value)).toBe('no')
  })

  it('should return undefined for undefined', () => {
    expect(generateYesNoBoolean(undefined)).toBeUndefined()
  })
})

describe('parseSingular', () => {
  it('should return the first element of an array', () => {
    expect(parseSingular([1, 2, 3])).toBe(1)
    expect(parseSingular(['a', 'b', 'c'])).toBe('a')
    expect(parseSingular([{ key: 'value' }, { another: 'object' }])).toEqual({ key: 'value' })
  })

  it('should return the value itself when not an array', () => {
    expect(parseSingular(42)).toBe(42)
    expect(parseSingular('string')).toBe('string')
    expect(parseSingular(true)).toBe(true)
    expect(parseSingular({ key: 'value' })).toEqual({ key: 'value' })
  })

  it('should handle empty arrays', () => {
    expect(parseSingular([])).toBeUndefined()
  })

  it('should handle arrays with undefined or null first elements', () => {
    expect(parseSingular([undefined, 1, 2])).toBeUndefined()
    expect(parseSingular([null, 1, 2])).toBeNull()
  })

  it('should handle array-like objects correctly', () => {
    const arrayLike = {
      0: 'first',
      1: 'second',
      length: 2,
    }

    expect(parseSingular(arrayLike)).toEqual(arrayLike)
  })

  it('should preserve the type of the input', () => {
    const numberResult = parseSingular<number>([42])
    const stringResult = parseSingular<string>('test')
    const objectResult = parseSingular<{ id: number }>({ id: 1 })

    expect(numberResult).toBeTypeOf('number')
    expect(stringResult).toBeTypeOf('string')
    expect(objectResult).toBeTypeOf('object')
  })

  it('should handle null and undefined', () => {
    expect(parseSingular(null)).toBeNull()
    expect(parseSingular(undefined)).toBeUndefined()
  })
})

describe('parseSingularOf', () => {
  it('should apply parse function to the first element of an array', () => {
    expect(parseSingularOf([1, 2, 3], parseString)).toBe('1')
    expect(parseSingularOf(['a', 'b', 'c'], parseString)).toBe('a')
    expect(parseSingularOf([42, 'text'], parseString)).toBe('42')
  })

  it('should read the next copy when one with its own namespace holds no value', () => {
    const value = [{ '@xmlns': 'atom', '@href': 'https://hub.example.com' }, 'https://example.com']
    const expected = 'https://example.com'

    expect(parseSingularOf(value, parseString)).toBe(expected)
  })

  it('should keep the first copy with a value when a later one has no namespace of its own', () => {
    const value = ['1:00', { '@xmlns': 'itunes' }, '2:00']
    const expected = '1:00'

    expect(parseSingularOf(value, parseString)).toBe(expected)
  })

  it('should not read past an empty first copy without its own namespace', () => {
    const value = ['', 'https://example.com']

    expect(parseSingularOf(value, parseString)).toBeUndefined()
  })

  it('should apply parse function to non-array values', () => {
    expect(parseSingularOf(42, parseString)).toBe('42')
    expect(parseSingularOf('123', parseNumber)).toBe(123)
    expect(parseSingularOf('true', parseBoolean)).toBe(true)
  })

  it('should return undefined when the parse function returns undefined', () => {
    expect(parseSingularOf({}, parseNumber)).toBeUndefined()
    expect(parseSingularOf('not-a-number', parseNumber)).toBeUndefined()
    expect(parseSingularOf([{}, 'string'], parseNumber)).toBeUndefined()
  })

  it('should handle empty arrays', () => {
    expect(parseSingularOf([], parseString)).toBeUndefined()
  })

  it('should handle arrays with undefined or null first elements', () => {
    expect(parseSingularOf([undefined, 1, 2], parseNumber)).toBeUndefined()
    expect(parseSingularOf([null, 1, 2], parseNumber)).toBeUndefined()
  })

  it('should preserve the type returned by the parse function', () => {
    const numberResult = parseSingularOf<number>('42', parseNumber)
    const stringResult = parseSingularOf<string>(42, parseString)
    const booleanResult = parseSingularOf<boolean>('true', parseBoolean)

    expect(numberResult).toBeTypeOf('number')
    expect(stringResult).toBeTypeOf('string')
    expect(booleanResult).toBeTypeOf('boolean')
  })

  it('should work with custom parse functions', () => {
    const parseUpperCase: ParseUtilExact<string> = (value) => {
      if (typeof value !== 'string') {
        return
      }

      return value.toUpperCase()
    }

    expect(parseSingularOf('hello', parseUpperCase)).toBe('HELLO')
    expect(parseSingularOf(['hello', 'world'], parseUpperCase)).toBe('HELLO')
    expect(parseSingularOf(123, parseUpperCase)).toBeUndefined()
  })

  it('should handle null and undefined input values', () => {
    expect(parseSingularOf(null, parseString)).toBeUndefined()
    expect(parseSingularOf(undefined, parseNumber)).toBeUndefined()
  })
})

describe('parseArray', () => {
  it('should handle arrays', () => {
    const value1: Array<string> = []
    const value2 = [1, 2, 3]
    const value3 = new Array(5)

    expect(parseArray(value1)).toEqual(value1)
    expect(parseArray(value2)).toEqual(value2)
    expect(parseArray(value3)).toEqual(value3)
  })

  it('should handle objects with sequential numeric keys starting from 0', () => {
    const value1 = {
      0: 'a',
      1: 'b',
      2: 'c',
    }
    const value2 = { 0: 'only one item' }

    expect(parseArray(value1)).toEqual(['a', 'b', 'c'])
    expect(parseArray(value2)).toEqual(['only one item'])
  })

  it('should return undefined for objects with length property', () => {
    const value1 = {
      0: 'a',
      1: 'b',
      length: 2,
    }
    const value2 = { length: 3 }

    expect(parseArray(value1)).toBeUndefined()
    expect(parseArray(value2)).toBeUndefined()
  })

  it('should return undefined for non-sequential or non-zero-indexed objects', () => {
    const value1 = {
      1: 'a',
      2: 'b',
    }
    const value2 = {
      0: 'a',
      2: 'b',
    }
    const value3 = {
      a: 1,
      b: 2,
    }
    const value4 = {
      0: 'a',
      1: 'b',
      5: 'c',
    }

    expect(parseArray(value1)).toBeUndefined()
    expect(parseArray(value2)).toBeUndefined()
    expect(parseArray(value3)).toBeUndefined()
    expect(parseArray(value4)).toBeUndefined()
  })

  it('should return undefined for primitive types', () => {
    const value1 = null
    const value2 = undefined
    const value3 = 42
    const value4 = 'string'
    const value5 = true
    const value6 = Symbol('sym')
    const value7 = BigInt(123)

    expect(parseArray(value1)).toBeUndefined()
    expect(parseArray(value2)).toBeUndefined()
    expect(parseArray(value3)).toBeUndefined()
    expect(parseArray(value4)).toBeUndefined()
    expect(parseArray(value5)).toBeUndefined()
    expect(parseArray(value6)).toBeUndefined()
    expect(parseArray(value7)).toBeUndefined()
  })

  it('should return undefined for other object types', () => {
    const value1 = {}
    const value2 = new Set([1, 2, 3])
    const value3 = new Map()
    const value4 = new Date()
    // biome-ignore lint/performance/useTopLevelRegex: It's for testing purposes.
    const value5Regex = /regex/
    const value6 = () => {}

    expect(parseArray(value1)).toBeUndefined()
    expect(parseArray(value2)).toBeUndefined()
    expect(parseArray(value3)).toBeUndefined()
    expect(parseArray(value4)).toBeUndefined()
    expect(parseArray(value5Regex)).toBeUndefined()
    expect(parseArray(value6)).toBeUndefined()
  })
})

describe('parseArrayOf', () => {
  const parser: ParseUtilExact<string> = (value) => {
    if (typeof value === 'number') {
      return value.toString()
    }

    if (typeof value !== 'string') {
      return
    }

    return value
  }

  it('should handle string', () => {
    const value = 'Jack'

    expect(parseArrayOf(value, parser)).toEqual(['Jack'])
  })

  it('should handle array of strings', () => {
    const value = ['John', 123]

    expect(parseArrayOf(value, parser)).toEqual(['John', '123'])
  })

  it('should handle array of mixed values', () => {
    const value = [true, {}, [], null, 'John', 123]

    expect(parseArrayOf(value, parser)).toEqual(['John', '123'])
  })

  it('should handle number', () => {
    const value = 420

    expect(parseArrayOf(value, parser)).toEqual(['420'])
  })

  it('should limit number of items when limit is provided', () => {
    const value = ['John', 'Jane', 'Jack']
    const expected = ['John', 'Jane']

    expect(parseArrayOf(value, parser, 2)).toEqual(expected)
  })

  it('should return all items when limit exceeds array length', () => {
    const value = ['John', 'Jane']
    const expected = ['John', 'Jane']

    expect(parseArrayOf(value, parser, 10)).toEqual(expected)
  })

  it('should return undefined when limit is 0', () => {
    const value = ['John', 'Jane', 'Jack']

    expect(parseArrayOf(value, parser, 0)).toBeUndefined()
  })

  it('should handle boolean', () => {
    const value = true

    expect(parseArrayOf(value, parser)).toBeUndefined()
  })

  it('should handle null', () => {
    const value = null

    expect(parseArrayOf(value, parser)).toBeUndefined()
  })

  it('should return undefined for undefined input', () => {
    const value = undefined

    expect(parseArrayOf(value, parser)).toBeUndefined()
  })
})

describe('limitArray', () => {
  it('should return original array when limit is undefined', () => {
    const value = [1, 2, 3, 4, 5]
    const expected = [1, 2, 3, 4, 5]

    expect(limitArray(value, undefined)).toEqual(expected)
  })

  it('should return first N items when limit is provided', () => {
    const value = [1, 2, 3, 4, 5]
    const expected = [1, 2, 3]

    expect(limitArray(value, 3)).toEqual(expected)
  })

  it('should return empty array when limit is 0', () => {
    const value = [1, 2, 3, 4, 5]

    expect(limitArray(value, 0)).toHaveLength(0)
  })

  it('should return all items when limit exceeds array length', () => {
    const value = [1, 2, 3]
    const expected = [1, 2, 3]

    expect(limitArray(value, 10)).toEqual(expected)
  })

  it('should handle empty array', () => {
    const value: Array<number> = []

    expect(limitArray(value, 5)).toHaveLength(0)
  })

  it('should handle single item array with limit 1', () => {
    const value = [1]

    expect(limitArray(value, 1)).toEqual([1])
  })

  it('should handle single item array with limit 0', () => {
    const value = [1]

    expect(limitArray(value, 0)).toHaveLength(0)
  })

  it('should return original array when limit is negative', () => {
    const value = [1, 2, 3, 4, 5]
    const expected = [1, 2, 3, 4, 5]

    expect(limitArray(value, -1)).toEqual(expected)
  })

  it('should return original array when limit is large negative number', () => {
    const value = [1, 2, 3, 4, 5]
    const expected = [1, 2, 3, 4, 5]

    expect(limitArray(value, -10)).toEqual(expected)
  })
})

describe('parseCsvOf', () => {
  it('should parse comma-separated string', () => {
    const value = 'podcast,technology,programming'
    const expected = ['podcast', 'technology', 'programming']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle whitespace around keywords', () => {
    const value = 'podcast, technology , programming'
    const expected = ['podcast', 'technology', 'programming']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle single keyword', () => {
    const value = 'podcast'
    const expected = ['podcast']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should parse comma-separated numbers', () => {
    const value = '1,2,3,4,5'
    const expected = [1, 2, 3, 4, 5]

    expect(parseCsvOf(value, parseNumber)).toEqual(expected)
  })

  it('should handle single number keyword', () => {
    const value = 123
    const expected = ['123']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle consecutive commas', () => {
    const value = 'podcast,,technology,,,programming'
    const expected = ['podcast', 'technology', 'programming']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle keywords with HTML entities', () => {
    const value = 'podcast,tech &amp; programming,science'
    const expected = ['podcast', 'tech & programming', 'science']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle keywords wrapped in CDATA', () => {
    const value = '<![CDATA[podcast,technology,programming]]>'
    const expected = ['podcast', 'technology', 'programming']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should normalize keywords with special characters', () => {
    const value = 'pod-cast,tech_nology,programming!'
    const expected = ['pod-cast', 'tech_nology', 'programming!']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should handle case sensitivity', () => {
    const value = 'Podcast,TECHNOLOGY,Programming'
    const expected = ['Podcast', 'TECHNOLOGY', 'Programming']

    expect(parseCsvOf(value, parseString)).toEqual(expected)
  })

  it('should filter out values that cannot be parsed', () => {
    const value = '1,a,2,b,3'
    const expected = [1, 2, 3]

    expect(parseCsvOf(value, parseNumber)).toEqual(expected)
  })

  it('should handle strings with trailing comma', () => {
    const value = '1,2,3,'
    const expected = [1, 2, 3]

    expect(parseCsvOf(value, parseNumber)).toEqual(expected)
  })

  it('should handle strings with only unparseable values', () => {
    const value = 'a,b,c'

    expect(parseCsvOf(value, parseNumber)).toBeUndefined()
  })

  it('should handle empty keywords (just commas)', () => {
    const value = ',,'

    expect(parseCsvOf(value, parseString)).toBeUndefined()
  })

  it('should handle empty string', () => {
    const value = ''

    expect(parseCsvOf(value, parseString)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(parseCsvOf(value, parseString)).toBeUndefined()
  })

  it('should handle non-string values', () => {
    expect(parseCsvOf(true, parseString)).toBeUndefined()
    expect(parseCsvOf(null, parseString)).toBeUndefined()
    expect(parseCsvOf(undefined, parseString)).toBeUndefined()
    expect(parseCsvOf([], parseString)).toBeUndefined()
    expect(parseCsvOf({}, parseString)).toBeUndefined()
  })
})

describe('generateCsvOf', () => {
  it('should generate comma-separated string from array', () => {
    const value = ['podcast', 'technology', 'programming']
    const expected = 'podcast,technology,programming'

    expect(generateCsvOf(value)).toBe(expected)
  })

  it('should generate comma-separated string from numbers', () => {
    const value = [1, 2, 3, 4, 5]
    const expected = '1,2,3,4,5'

    expect(generateCsvOf(value)).toBe(expected)
  })

  it('should handle single item array', () => {
    const value = ['podcast']
    const expected = 'podcast'

    expect(generateCsvOf(value)).toBe(expected)
  })

  it('should handle mixed types', () => {
    const value = [1, 'podcast', true, null]
    const expected = '1,podcast,true'

    expect(generateCsvOf(value)).toBe(expected)
  })

  it('should use generate function when provided', () => {
    const value = ['  podcast  ', '  technology  ', '  programming  ']
    const expected = 'podcast,technology,programming'

    expect(generateCsvOf(value, parseString)).toBe(expected)
  })

  it('should filter out undefined values with generate function', () => {
    const value = ['1', 'invalid', '2', 'also invalid', '3']
    const expected = '1,2,3'

    expect(generateCsvOf(value, parseNumber)).toBe(expected)
  })

  it('should return undefined for empty array', () => {
    const value: Array<string> = []

    expect(generateCsvOf(value)).toBeUndefined()
  })

  it('should return undefined for undefined value', () => {
    const value = undefined

    expect(generateCsvOf(value)).toBeUndefined()
  })

  it('should return undefined when all values are filtered out', () => {
    const value = ['invalid', 'also invalid', 'still invalid']

    expect(generateCsvOf(value, parseNumber)).toBeUndefined()
  })

  it('should handle array with falsy values', () => {
    const value = [0, '', false]
    const expected = '0,,false'

    expect(generateCsvOf(value)).toBe(expected)
  })
})

describe('generateXmlStylesheet', () => {
  describe('required attributes', () => {
    it('should generate stylesheet with only required attributes', () => {
      const value = {
        type: 'text/xsl',
        href: '/styles/feed.xsl',
      }
      const expected = '<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should handle CSS stylesheets', () => {
      const value = {
        type: 'text/css',
        href: 'https://example.com/styles.css',
      }
      const expected = '<?xml-stylesheet type="text/css" href="https://example.com/styles.css"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })
  })

  describe('optional attributes', () => {
    it('should include title when provided', () => {
      const value = {
        type: 'text/xsl',
        href: '/styles/feed.xsl',
        title: 'Feed Stylesheet',
      }
      const expected =
        '<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl" title="Feed Stylesheet"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should include media when provided', () => {
      const value = {
        type: 'text/css',
        href: '/styles/mobile.css',
        media: 'screen and (max-width: 768px)',
      }
      const expected =
        '<?xml-stylesheet type="text/css" href="/styles/mobile.css" media="screen and (max-width: 768px)"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should include alternate="yes" when alternate is true', () => {
      const value = {
        type: 'text/xsl',
        href: '/styles/feed.xsl',
        alternate: true,
      }
      const expected = '<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl" alternate="yes"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should include all provided optional attributes', () => {
      const value = {
        type: 'text/xsl',
        href: '/styles/feed.xsl',
        title: 'Pretty Feed',
        media: 'screen',
        charset: 'utf-8',
        alternate: false,
      }
      const expected =
        '<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl" title="Pretty Feed" media="screen" charset="utf-8" alternate="no"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should skip undefined optional attributes', () => {
      const value = {
        type: 'text/css',
        href: '/styles/print.css',
        title: 'Print Styles',
        media: undefined,
        charset: undefined,
        alternate: undefined,
      }
      const expected =
        '<?xml-stylesheet type="text/css" href="/styles/print.css" title="Print Styles"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })
  })

  describe('special characters', () => {
    it('should handle URLs with query parameters', () => {
      const value = {
        type: 'text/xsl',
        href: '/styles/feed.xsl?version=1.2&theme=dark',
      }
      const expected =
        '<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl?version=1.2&theme=dark"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })

    it('should handle titles with spaces', () => {
      const value = {
        type: 'text/css',
        href: '/styles/feed.css',
        title: 'My Custom Feed Style',
      }
      const expected =
        '<?xml-stylesheet type="text/css" href="/styles/feed.css" title="My Custom Feed Style"?>'

      expect(generateXmlStylesheet(value)).toBe(expected)
    })
  })

  describe('edge cases', () => {
    it('should return undefined when all fields are empty strings', () => {
      const value = {
        type: '',
        href: '',
        title: '',
        media: '',
        charset: '',
      }

      expect(generateXmlStylesheet(value)).toBeUndefined()
    })

    it('should return undefined when all fields are whitespace', () => {
      const value = {
        type: '   ',
        href: '  ',
      }

      expect(generateXmlStylesheet(value)).toBeUndefined()
    })

    it('should return undefined when all fields are undefined', () => {
      const value = {
        type: undefined,
        href: undefined,
        title: undefined,
      }

      // @ts-expect-error: This is for testing purposes.
      expect(generateXmlStylesheet(value)).toBeUndefined()
    })
  })
})

describe('generateXml', () => {
  const mockBuilder: XMLBuilder = {
    build: (value: string) => `<root>${value}</root>`,
  }

  it('should generate XML with proper declaration header', () => {
    const value = 'test content'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace single apostrophe entity', () => {
    const value = 'don&apos;t'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>don\'t</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace multiple apostrophe entities', () => {
    const value = 'don&apos;t worry, it&apos;s fine'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>don\'t worry, it\'s fine</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should keep an apostrophe entity inside CDATA', () => {
    const value = '<![CDATA[Don&apos;t]]>'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root><![CDATA[Don&apos;t]]></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace an apostrophe entity after a CDATA section', () => {
    const value = '<![CDATA[Don&apos;t]]>don&apos;t'
    const expected =
      '<?xml version="1.0" encoding="utf-8"?>\n<root><![CDATA[Don&apos;t]]>don\'t</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should keep an apostrophe entity in a single-quoted attribute of raw markup', () => {
    const value = "<p title='Don&apos;t'>don&apos;t</p>"
    const expected =
      '<?xml version="1.0" encoding="utf-8"?>\n<root><p title=\'Don&apos;t\'>don\'t</p></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should keep an apostrophe entity in a single-quoted attribute that holds a bracket', () => {
    const value = "<p title = 'a > Don&apos;t'>b</p>"
    const expected =
      '<?xml version="1.0" encoding="utf-8"?>\n<root><p title = \'a > Don&apos;t\'>b</p></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace a control character in text with a replacement character', () => {
    const value = 'a\u0008b'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>a\uFFFDb</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace a control character inside CDATA', () => {
    const value = '<![CDATA[a\u0008b]]>'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root><![CDATA[a\uFFFDb]]></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should keep CDATA open when a control character splits its terminator', () => {
    const value = '<![CDATA[a]]\u0008>b]]>'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root><![CDATA[a]]\uFFFD>b]]></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should replace a noncharacter', () => {
    const value = 'a\uFFFEb\uFFFFc'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>a\uFFFDb\uFFFDc</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should keep tabs and line breaks', () => {
    const value = 'a\tb\nc\rd'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>a\tb\nc\rd</root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should handle a long run of unclosed CDATA openings', () => {
    const openings = '<![CDATA['.repeat(100000)
    const value = `don&apos;t\u0008${openings}`

    expect(generateXml(mockBuilder, value)).toContain(openings)
  })

  it('should handle empty value input', () => {
    const value = ''
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root></root>'

    expect(generateXml(mockBuilder, value)).toBe(expected)
  })

  it('should include single stylesheet when provided', () => {
    const value = 'test content'
    const options = {
      stylesheets: [{ type: 'text/xsl', href: '/styles/feed.xsl' }],
    }
    const expected =
      '<?xml version="1.0" encoding="utf-8"?>\n<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value, options)).toBe(expected)
  })

  it('should include multiple stylesheets when provided', () => {
    const value = 'test content'
    const options = {
      stylesheets: [
        { type: 'text/xsl', href: '/styles/feed.xsl' },
        { type: 'text/css', href: '/styles/feed.css', media: 'screen' },
      ],
    }
    const expected =
      '<?xml version="1.0" encoding="utf-8"?>\n<?xml-stylesheet type="text/xsl" href="/styles/feed.xsl"?>\n<?xml-stylesheet type="text/css" href="/styles/feed.css" media="screen"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value, options)).toBe(expected)
  })

  it('should generate XML without stylesheets when array is empty', () => {
    const value = 'test content'
    const options = {
      stylesheets: [],
    }
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value, options)).toBe(expected)
  })

  it('should generate XML without stylesheets when stylesheets is undefined', () => {
    const value = 'test content'
    const options = {}
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value, options)).toBe(expected)
  })

  it('should generate XML without stylesheets when options parameter is undefined', () => {
    const value = 'test content'
    const expected = '<?xml version="1.0" encoding="utf-8"?>\n<root>test content</root>'

    expect(generateXml(mockBuilder, value, undefined)).toBe(expected)
  })
})

const zonedDates = [
  'Wed, 17 May 2023 17:02:07 +0200',
  '2023-05-17T17:02:07+02:00',
  '2023-05-17T17:02:07+0200',
  '2023-05-17T17:02:07.000+02:00',
  'May 17 2023 5:02:07 PM +0200',
  'Wed, 17 May 2023 11:02:07 EDT',
  'May 17 2023 3:02:07 PM GMT',
  'Wed, 17 May 2023 15:02:07 UT',
  'Wed, 17 May 2023 15:02:07 UTC',
  'Wed, 17 May 2023 10:02:07 CDT',
  'Wed, 17 May 2023 09:02:07 MDT',
  'Wed, 17 May 2023 07:02:07 PST',
  'Wed May 17 11:02:07 2023 -0400',
  'May 17 15:02:07 2023 GMT',
  'Wed May 17 11:02:07 2023 -4:00',
  'Wed May 17 17:02:07 2023 +2',
  '17 May 2023 11:02:07 (EDT)-0400',
]

const midnightDates = ['17 May 2023 0:0:0 GMT', 'Wed, 17 May 2023 GMT', 'Wed, 17 May 2023 Z']

// Each of these is a different instant, or a different day, depending on the machine's time zone.
const zonelessDates = [
  '2023-05-17T15:02:07',
  'Wed, 17 May 2023 15:02:07',
  'May 17, 2023',
  'May 17 2023 3:02 PM',
  '2023-05-17T15:02:07 (UTC)',
  '2023-05-17T15:02:07 (UTC+02:00)',
]

const partialDates = ['2023', '2023-05', '2023-05-17']

describe('generateRfc822Date', () => {
  it('should format Date object to RFC822 string', () => {
    const value = new Date('2023-03-15T12:00:00Z')
    const expected = 'Wed, 15 Mar 2023 12:00:00 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should format valid date string to RFC822 string', () => {
    const value = '2023-03-15T12:00:00Z'
    const expected = 'Wed, 15 Mar 2023 12:00:00 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should handle date string with milliseconds', () => {
    const value = '2023-05-17T15:02:07.123Z'
    const expected = 'Wed, 17 May 2023 15:02:07 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should handle date string without milliseconds', () => {
    const value = '2023-05-17T15:02:07Z'
    const expected = 'Wed, 17 May 2023 15:02:07 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should handle Date object with milliseconds', () => {
    const value = new Date('2023-05-17T15:02:07.123Z')
    const expected = 'Wed, 17 May 2023 15:02:07 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should handle timezone conversion to UTC', () => {
    const value = new Date('2023-05-17T15:02:07.000+02:00')
    const expected = 'Wed, 17 May 2023 13:02:07 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should handle edge case dates', () => {
    const unixEpoch = new Date('1970-01-01T00:00:00.000Z')
    const expected = 'Thu, 01 Jan 1970 00:00:00 GMT'

    expect(generateRfc822Date(unixEpoch)).toBe(expected)
  })

  it('should handle future dates', () => {
    const futureDate = new Date('2099-12-31T23:59:59.999Z')
    const expected = 'Thu, 31 Dec 2099 23:59:59 GMT'

    expect(generateRfc822Date(futureDate)).toBe(expected)
  })

  it.each(zonedDates)('should convert %s to UTC', (value) => {
    const expected = 'Wed, 17 May 2023 15:02:07 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it.each(midnightDates)('should convert %s to midnight UTC', (value) => {
    const expected = 'Wed, 17 May 2023 00:00:00 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it.each(zonelessDates)('should return %s, which names no time zone, as given', (value) => {
    expect(generateRfc822Date(value)).toBe(value)
  })

  it('should read an ISO date with no time as midnight UTC', () => {
    const value = '2023-05-17'
    const expected = 'Wed, 17 May 2023 00:00:00 GMT'

    expect(generateRfc822Date(value)).toBe(expected)
  })

  it('should return original string for invalid date string', () => {
    expect(generateRfc822Date('not a date')).toBe('not a date')
    expect(generateRfc822Date('invalid date string')).toBe('invalid date string')
    expect(generateRfc822Date('2023-13-45')).toBe('2023-13-45')
  })

  it('should return undefined for invalid Date object', () => {
    const invalidDate = new Date('invalid')

    expect(generateRfc822Date(invalidDate)).toBeUndefined()
  })

  it('should return undefined for undefined', () => {
    expect(generateRfc822Date(undefined)).toBeUndefined()
  })

  it('should return empty string for empty string', () => {
    expect(generateRfc822Date('')).toBeUndefined()
  })
})

describe('generateRfc3339Date', () => {
  it('should format Date object to RFC3339 string', () => {
    const value = new Date('2023-03-15T12:00:00Z')
    const expected = '2023-03-15T12:00:00.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should format valid date string to RFC3339 string', () => {
    const value = '2023-03-15T12:00:00Z'
    const expected = '2023-03-15T12:00:00.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should handle date string with milliseconds', () => {
    const value = '2023-05-17T15:02:07.123Z'
    const expected = '2023-05-17T15:02:07.123Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should handle date string without milliseconds', () => {
    const value = '2023-05-17T15:02:07Z'
    const expected = '2023-05-17T15:02:07.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should handle Date object with milliseconds', () => {
    const value = new Date('2023-05-17T15:02:07.123Z')
    const expected = '2023-05-17T15:02:07.123Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should handle timezone conversion to UTC', () => {
    const value = new Date('2023-05-17T15:02:07.000+02:00')
    const expected = '2023-05-17T13:02:07.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should handle edge case dates', () => {
    const unixEpoch = new Date('1970-01-01T00:00:00.000Z')
    const expected = '1970-01-01T00:00:00.000Z'

    expect(generateRfc3339Date(unixEpoch)).toBe(expected)
  })

  it('should handle future dates', () => {
    const futureDate = new Date('2099-12-31T23:59:59.999Z')
    const expected = '2099-12-31T23:59:59.999Z'

    expect(generateRfc3339Date(futureDate)).toBe(expected)
  })

  it.each(zonedDates)('should convert %s to UTC', (value) => {
    const expected = '2023-05-17T15:02:07.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it.each(zonelessDates)('should return %s, which names no time zone, as given', (value) => {
    expect(generateRfc3339Date(value)).toBe(value)
  })

  it('should read an ISO date with no time as midnight UTC', () => {
    const value = '2023-05-17'
    const expected = '2023-05-17T00:00:00.000Z'

    expect(generateRfc3339Date(value)).toBe(expected)
  })

  it('should return original string for invalid date string', () => {
    expect(generateRfc3339Date('not a date')).toBe('not a date')
    expect(generateRfc3339Date('invalid date string')).toBe('invalid date string')
    expect(generateRfc3339Date('2023-13-45')).toBe('2023-13-45')
  })

  it('should return undefined for invalid Date object', () => {
    const invalidDate = new Date('invalid')

    expect(generateRfc3339Date(invalidDate)).toBeUndefined()
  })

  it('should return undefined for undefined', () => {
    expect(generateRfc3339Date(undefined)).toBeUndefined()
  })

  it('should return undefined for empty string', () => {
    expect(generateRfc3339Date('')).toBeUndefined()
  })
})

describe('generateW3cdtfDate', () => {
  it.each(partialDates)('should keep %s without adding a time', (value) => {
    expect(generateW3cdtfDate(value)).toBe(value)
  })

  it('should convert a date with a time and a zone to UTC', () => {
    const value = '2023-05-17T17:02:07+02:00'
    const expected = '2023-05-17T15:02:07.000Z'

    expect(generateW3cdtfDate(value)).toBe(expected)
  })

  it('should format a Date object', () => {
    const value = new Date('2023-05-17T00:00:00Z')
    const expected = '2023-05-17T00:00:00.000Z'

    expect(generateW3cdtfDate(value)).toBe(expected)
  })

  it('should return undefined for undefined', () => {
    expect(generateW3cdtfDate(undefined)).toBeUndefined()
  })
})

describe('generateXsdDate', () => {
  const wholeDays = ['2026-10-12', '2026-10-12Z', '2026-10-12+02:00', '2026-10-12-05:00']

  it.each(wholeDays)('should keep the whole day %s without adding a time', (value) => {
    expect(generateXsdDate(value)).toBe(value)
  })

  it('should convert a date with a time and a zone to UTC', () => {
    const value = '2026-10-11T14:00:00-07:00'
    const expected = '2026-10-11T21:00:00.000Z'

    expect(generateXsdDate(value)).toBe(expected)
  })

  it('should keep a time that names no zone', () => {
    const value = '2026-12-21T08:00:00'

    expect(generateXsdDate(value)).toBe(value)
  })

  it('should format a Date object', () => {
    const value = new Date('2026-10-12T00:00:00Z')
    const expected = '2026-10-12T00:00:00.000Z'

    expect(generateXsdDate(value)).toBe(expected)
  })

  it('should return undefined for undefined', () => {
    expect(generateXsdDate(undefined)).toBeUndefined()
  })
})

describe('detectNamespaces', () => {
  it('should detect single namespace', () => {
    const value = {
      title: 'Test',
      'atom:link': 'http://example.com',
      description: 'Test description',
    }
    const expected = new Set(['atom'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should detect multiple namespaces', () => {
    const value = {
      title: 'Test',
      'atom:link': 'http://example.com',
      'dc:creator': 'John Doe',
      'itunes:author': 'Jane Doe',
      description: 'Test description',
    }
    const expected = new Set(['atom', 'dc', 'itunes'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should detect namespaces with various formats', () => {
    const value = {
      'namespace:key': 'value',
      'ns2:another': 'value',
      'x:short': 'value',
      'very-long-namespace:key': 'value',
    }
    const expected = new Set(['namespace', 'ns2', 'x', 'very-long-namespace'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle keys without namespaces', () => {
    const value = {
      title: 'Test',
      description: 'Description',
      link: 'http://example.com',
    }
    const expected = new Set<string>()

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle empty object', () => {
    const value = {}
    const expected = new Set<string>()

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle keys with multiple colons', () => {
    const value = {
      'ns:key:subkey': 'value',
      'prefix:middle:suffix': 'value',
    }
    const expected = new Set(['ns', 'prefix'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle keys with colon at the end', () => {
    const value = {
      'trailing:': 'value',
      'normal:key': 'value',
    }
    const expected = new Set(['trailing', 'normal'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle keys with colon but no namespace', () => {
    const value = {
      ':leadingColon': 'value',
      'normal:key': 'value',
    }
    const expected = new Set(['normal'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle numeric keys with namespaces', () => {
    const value = {
      'ns:123': 'value',
      'prefix:456': 'value',
      '789': 'no namespace',
    }
    const expected = new Set(['ns', 'prefix'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle special characters in namespace', () => {
    const value = {
      'my-namespace:key': 'value',
      'my_namespace:key': 'value',
      'my.namespace:key': 'value',
      'MY-NAMESPACE:key': 'value',
    }
    const expected = new Set(['my-namespace', 'my_namespace', 'my.namespace', 'MY-NAMESPACE'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should deduplicate same namespaces', () => {
    const value = {
      'atom:link': 'http://example.com',
      'atom:author': 'John Doe',
      'atom:title': 'Test',
      'dc:creator': 'Jane Doe',
      'dc:date': '2023-01-01',
    }
    const expected = new Set(['atom', 'dc'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle mixed content with and without namespaces', () => {
    const value = {
      title: 'Regular Title',
      'atom:link': { '@href': 'http://example.com', '@rel': 'self' },
      description: 'Regular description',
      'itunes:author': 'Podcast Author',
      'itunes:category': { '@text': 'Technology' },
      pubDate: 'Mon, 15 Mar 2023 12:00:00 GMT',
      'dc:creator': 'Creator Name',
    }
    const expected = new Set(['atom', 'itunes', 'dc'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle real-world RSS/Atom namespace examples', () => {
    const value = {
      'atom:link': 'http://example.com',
      'content:encoded': '<p>HTML content</p>',
      'dc:creator': 'John Doe',
      'georss:point': '45.256 -71.92',
      'itunes:author': 'Podcast Author',
      'media:content': { '@url': 'http://example.com/media.jpg' },
      'podcast:transcript': { '@url': 'http://example.com/transcript.json' },
      'slash:comments': '10',
      'sy:updatefrequency': '1',
      'thr:total': '5',
    }
    const expected = new Set([
      'atom',
      'content',
      'dc',
      'georss',
      'itunes',
      'media',
      'podcast',
      'slash',
      'sy',
      'thr',
    ])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should detect a namespace nested under a repeated key when recursive', () => {
    const value = {
      link: { '@href': 'https://example.com/' },
      entry: {
        link: {
          '@href': 'https://example.com/post#comments',
          '@thr:count': 3,
        },
      },
    }
    const expected = new Set(['thr'])

    expect(detectNamespaces(value, true)).toEqual(expected)
  })

  it('should handle objects with symbol keys', () => {
    const sym = Symbol('test')
    const value = {
      'atom:link': 'http://example.com',
      [sym]: 'symbol value',
      'dc:creator': 'John Doe',
    }
    const expected = new Set(['atom', 'dc'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle objects with numeric string keys', () => {
    const value = {
      '0': 'numeric key',
      '1:2': 'looks like namespace',
      'atom:link': 'http://example.com',
    }
    const expected = new Set(['1', 'atom'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle edge case with only colon', () => {
    const value = {
      ':': 'just colon',
      'a:b': 'normal namespace',
    }
    const expected = new Set(['a'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle very long namespace names', () => {
    const value = {
      'this-is-a-very-long-namespace-name:key': 'value',
      'short:key': 'value',
    }
    const expected = new Set(['this-is-a-very-long-namespace-name', 'short'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should handle Unicode characters in namespaces', () => {
    const value = {
      'café:item': 'coffee',
      'naïve:approach': 'test',
      'normal:key': 'value',
    }
    const expected = new Set(['café', 'naïve', 'normal'])

    expect(detectNamespaces(value)).toEqual(expected)
  })

  it('should detect namespaces in nested RSS feed structures', () => {
    const value = {
      rss: {
        '@version': '2.0',
        channel: {
          title: 'Tech Podcast',
          'atom:link': {
            '@href': 'https://example.com/feed.xml',
            '@rel': 'self',
            '@type': 'application/rss+xml',
          },
          item: [
            {
              title: 'Understanding JavaScript',
              'dc:creator': 'John Doe',
              'itunes:duration': '45:30',
              'slash:comments': '12',
            },
            {
              title: 'React Best Practices',
              'content:encoded': '<p>In this episode...</p>',
              'georss:point': '37.7749 -122.4194',
            },
          ],
        },
      },
    }
    const expected = new Set(['atom', 'dc', 'itunes', 'slash', 'content', 'georss'])

    expect(detectNamespaces(value, true)).toEqual(expected)
  })

  it('should detect threading namespace in link attributes', () => {
    const value = {
      rss: {
        '@version': '2.0',
        channel: {
          item: {
            title: 'Blog Post with Discussion',
            link: {
              '@href': 'https://example.com/post/123',
              '@thr:count': '25',
              '@thr:updated': '2023-12-15T14:30:00Z',
            },
          },
        },
      },
    }
    const expected = new Set(['thr'])

    expect(detectNamespaces(value, true)).toEqual(expected)
  })

  it('should only detect top-level namespaces when recursive=false (default)', () => {
    const nestedValue = {
      'top:level': 'value',
      normalKey: 'no namespace',
      nested: {
        'inner:namespace': 'value',
        'another:inner': 'value',
        deepNested: {
          'deep:namespace': 'value',
        },
      },
      array: [
        {
          'array:namespace': 'value',
        },
      ],
    }
    const expected = new Set(['top'])
    expect(detectNamespaces(nestedValue)).toEqual(expected)
    expect(detectNamespaces(nestedValue, false)).toEqual(expected)
  })

  it('should detect all namespaces when recursive=true', () => {
    const nestedValue = {
      'top:level': 'value',
      normalKey: 'no namespace',
      nested: {
        'inner:namespace': 'value',
        'another:inner': 'value',
        deepNested: {
          'deep:namespace': 'value',
        },
      },
      array: [
        {
          'array:namespace': 'value',
        },
      ],
    }
    const expected = new Set(['top', 'inner', 'another', 'deep', 'array'])
    expect(detectNamespaces(nestedValue, true)).toEqual(expected)
  })

  it('should handle arrays recursively when recursive=true', () => {
    const value = {
      'top:level': 'value',
      items: [
        { 'item1:namespace': 'value' },
        { 'item2:namespace': 'value' },
        {
          'item3:namespace': 'value',
          nested: {
            'nested:namespace': 'value',
          },
        },
      ],
    }
    const expectedNonRecursive = new Set(['top'])
    const expectedRecursive = new Set(['top', 'item1', 'item2', 'item3', 'nested'])

    expect(detectNamespaces(value, false)).toEqual(expectedNonRecursive)
    expect(detectNamespaces(value, true)).toEqual(expectedRecursive)
  })

  it('should handle deeply nested objects when recursive=true', () => {
    const value = {
      'level1:ns': 'value',
      level2: {
        'level2:ns': 'value',
        level3: {
          'level3:ns': 'value',
          level4: {
            'level4:ns': 'value',
          },
        },
      },
    }
    const expectedNonRecursive = new Set(['level1'])
    const expectedRecursive = new Set(['level1', 'level2', 'level3', 'level4'])

    expect(detectNamespaces(value, false)).toEqual(expectedNonRecursive)
    expect(detectNamespaces(value, true)).toEqual(expectedRecursive)
  })

  it('should handle empty nested objects correctly with recursive parameter', () => {
    const value = {
      'top:namespace': 'value',
      empty: {},
      emptyArray: [],
      nested: {
        alsoEmpty: {},
      },
    }
    const expectedNonRecursive = new Set(['top'])
    const expectedRecursive = new Set(['top'])

    expect(detectNamespaces(value, false)).toEqual(expectedNonRecursive)
    expect(detectNamespaces(value, true)).toEqual(expectedRecursive)
  })

  it('should return empty set for non-object input', () => {
    const expected = new Set<string>()

    expect(detectNamespaces(null)).toEqual(expected)
    expect(detectNamespaces(undefined)).toEqual(expected)
    expect(detectNamespaces('atom:link')).toEqual(expected)
    expect(detectNamespaces(42)).toEqual(expected)
    expect(detectNamespaces(true)).toEqual(expected)
  })

  it('should respect seenKeys optimization in recursive mode', () => {
    const value = {
      'duplicate:key': 'value1',
      nested1: {
        'duplicate:key': 'value2',
        'other:namespace': 'value',
      },
      nested2: {
        'duplicate:key': 'value3',
        'another:namespace': 'value',
      },
    }
    const expectedNonRecursive = new Set(['duplicate'])
    const expectedRecursive = new Set(['duplicate', 'other', 'another'])

    expect(detectNamespaces(value, false)).toEqual(expectedNonRecursive)
    expect(detectNamespaces(value, true)).toEqual(expectedRecursive)
  })
})

describe('generateNamespaceAttrs', () => {
  it('should generate namespace attributes for all known namespaces when present', () => {
    const value = {
      title: 'Comprehensive Feed',
      'atom:link': 'http://example.com/feed.xml',
      'content:encoded': '<p>HTML content</p>',
      'dc:creator': 'John Doe',
      'georss:point': '45.256 -71.92',
      'itunes:author': 'Podcast Author',
      'media:content': { '@url': 'http://example.com/media.jpg' },
      'podcast:transcript': { '@url': 'http://example.com/transcript.json' },
      'slash:comments': '10',
      'sy:updatePeriod': 'hourly',
      'thr:total': '5',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:content': 'http://purl.org/rss/1.0/modules/content/',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
      '@xmlns:georss': 'http://www.georss.org/georss',
      '@xmlns:itunes': 'http://www.itunes.com/dtds/podcast-1.0.dtd',
      '@xmlns:media': 'http://search.yahoo.com/mrss/',
      '@xmlns:podcast': 'https://podcastindex.org/namespace/1.0',
      '@xmlns:slash': 'http://purl.org/rss/1.0/modules/slash/',
      '@xmlns:sy': 'http://purl.org/rss/1.0/modules/syndication/',
      '@xmlns:thr': 'http://purl.org/syndication/thread/1.0',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should generate namespace attributes for single known namespace', () => {
    const value = {
      title: 'Example Feed',
      'atom:link': 'http://example.com/feed.xml',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should ignore unknown namespaces and only include known ones', () => {
    const value = {
      title: 'Mixed Feed',
      'atom:link': 'http://example.com/feed.xml',
      'unknown:namespace': 'ignored value',
      'dc:creator': 'John Doe',
      'custom:property': 'also ignored',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should handle properties with multiple colons correctly', () => {
    const value = {
      title: 'Example Feed',
      'atom:link:href': 'http://example.com/feed.xml',
      'dc:creator:name': 'John Doe',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should handle properties with colon at the end', () => {
    const value = {
      title: 'Example Feed',
      'atom:': 'trailing colon',
      'dc:creator': 'John Doe',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should ignore properties with colon at the beginning', () => {
    const value = {
      title: 'Example Feed',
      ':leadingColon': 'ignored',
      'atom:link': 'http://example.com/feed.xml',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should handle duplicate namespace detection correctly', () => {
    const value = {
      'atom:link': 'http://example.com/feed.xml',
      'atom:author': 'John Doe',
      'atom:title': 'Example Title',
      'dc:creator': 'Jane Smith',
      'dc:date': '2023-01-01',
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })

  it('should return undefined when no namespaced properties are present', () => {
    const value = {
      title: 'Example Title',
      description: 'Description without namespaces',
      link: 'http://example.com',
      author: 'John Doe',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toBeUndefined()
  })

  it('should return undefined when object has namespaces not in known URLs', () => {
    const value = {
      title: 'Example Title',
      'unknown:namespace': 'some value',
      'custom:property': 'another value',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toBeUndefined()
  })

  it('should return undefined for empty objects', () => {
    expect(generateNamespaceAttrs({}, namespaceUris)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(generateNamespaceAttrs(null, namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs(undefined, namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs('string', namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs(42, namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs(true, namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs([], namespaceUris)).toBeUndefined()
    expect(generateNamespaceAttrs(() => {}, namespaceUris)).toBeUndefined()
  })

  it('should detect namespaces in nested structures using recursive detection', () => {
    const value = {
      title: 'Feed Title',
      'atom:link': 'http://example.com/feed.xml',
      items: [
        {
          title: 'Item 1',
          'dc:creator': 'John Doe',
          nested: {
            'itunes:duration': '30:45',
          },
        },
      ],
    }
    const expected = {
      '@xmlns:atom': 'http://www.w3.org/2005/Atom',
      '@xmlns:dc': 'http://purl.org/dc/elements/1.1/',
      '@xmlns:itunes': 'http://www.itunes.com/dtds/podcast-1.0.dtd',
    }

    expect(generateNamespaceAttrs(value, namespaceUris)).toEqual(expected)
  })
})

describe('generateCdataString', () => {
  it('should wrap HTML content in CDATA object', () => {
    const value1 = '<p>HTML content</p>'
    const value2 = 'Text with <strong>bold</strong> formatting'
    const value3 = 'Content with > greater than'
    const expected1 = { '#cdata': '<p>HTML content</p>' }
    const expected2 = { '#cdata': 'Text with <strong>bold</strong> formatting' }
    const expected3 = { '#cdata': 'Content with > greater than' }

    expect(generateCdataString(value1)).toEqual(expected1)
    expect(generateCdataString(value2)).toEqual(expected2)
    expect(generateCdataString(value3)).toEqual(expected3)
  })

  it('should wrap content with ampersands in CDATA object', () => {
    const value1 = 'Text with & ampersand'
    const value2 = 'Multiple & ampersands & here'
    const expected1 = { '#cdata': 'Text with & ampersand' }
    const expected2 = { '#cdata': 'Multiple & ampersands & here' }

    expect(generateCdataString(value1)).toEqual(expected1)
    expect(generateCdataString(value2)).toEqual(expected2)
  })

  it('should wrap content with CDATA end markers in CDATA object', () => {
    const value = 'Text with ]]> marker'
    const expected = { '#cdata': 'Text with ]]> marker' }

    expect(generateCdataString(value)).toEqual(expected)
  })

  it('should return simple text as string', () => {
    const value1 = 'Simple text content'
    const value2 = 'Text with numbers 123 and spaces'
    const value3 = 'Text with special chars !@#$%^*()_+-='
    const expected1 = 'Simple text content'
    const expected2 = 'Text with numbers 123 and spaces'
    const expected3 = 'Text with special chars !@#$%^*()_+-='

    expect(generateCdataString(value1)).toBe(expected1)
    expect(generateCdataString(value2)).toBe(expected2)
    expect(generateCdataString(value3)).toBe(expected3)
  })

  it('should handle empty string', () => {
    const value = ''

    expect(generateCdataString(value)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(generateCdataString(value)).toBeUndefined()
  })

  it('should handle non-string inputs', () => {
    expect(generateCdataString(undefined)).toBeUndefined()
  })
})

describe('generateTextOrCdataString', () => {
  it('should wrap simple text in #text object', () => {
    const value = 'Simple text content'
    const expected = { '#text': 'Simple text content' }

    expect(generateTextOrCdataString(value)).toEqual(expected)
  })

  it('should trim simple text before wrapping in #text object', () => {
    const value = '  Text with spaces  '
    const expected = { '#text': 'Text with spaces' }

    expect(generateTextOrCdataString(value)).toEqual(expected)
  })

  it('should wrap HTML content in #cdata object', () => {
    const value = '<p>HTML content</p>'
    const expected = { '#cdata': '<p>HTML content</p>' }

    expect(generateTextOrCdataString(value)).toEqual(expected)
  })

  it('should wrap content with ampersands in #cdata object', () => {
    const value = 'Text with & ampersand'
    const expected = { '#cdata': 'Text with & ampersand' }

    expect(generateTextOrCdataString(value)).toEqual(expected)
  })

  it('should handle empty string', () => {
    const value = ''

    expect(generateTextOrCdataString(value)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(generateTextOrCdataString(value)).toBeUndefined()
  })

  it('should handle non-string inputs', () => {
    expect(generateTextOrCdataString(undefined)).toBeUndefined()
  })

  it.todo('should handle text containing a CDATA end marker', () => {
    // A value containing ']]>' is wrapped verbatim in #cdata, which produces invalid XML.
    // Decide whether the marker should be split across multiple CDATA sections and pin the output.
  })
})

describe('generatePlainString', () => {
  it('should return trimmed string for simple text', () => {
    const value1 = 'Simple text content'
    const value2 = '  Text with spaces  '
    const value3 = 'Text with special chars !@#$%^*()_+-='
    const expected1 = 'Simple text content'
    const expected2 = 'Text with spaces'
    const expected3 = 'Text with special chars !@#$%^*()_+-='

    expect(generatePlainString(value1)).toBe(expected1)
    expect(generatePlainString(value2)).toBe(expected2)
    expect(generatePlainString(value3)).toBe(expected3)
  })

  it('should return string even if it contains XML characters', () => {
    const value1 = '<p>HTML content</p>'
    const value2 = 'Text with & ampersand'
    const value3 = 'Content with > greater than'
    const expected1 = '<p>HTML content</p>'
    const expected2 = 'Text with & ampersand'
    const expected3 = 'Content with > greater than'

    expect(generatePlainString(value1)).toBe(expected1)
    expect(generatePlainString(value2)).toBe(expected2)
    expect(generatePlainString(value3)).toBe(expected3)
  })

  it('should handle empty string', () => {
    const value = ''

    expect(generatePlainString(value)).toBeUndefined()
  })

  it('should handle string with only whitespace', () => {
    const value = '   '

    expect(generatePlainString(value)).toBeUndefined()
  })

  it('should handle non-string inputs', () => {
    expect(generatePlainString(undefined)).toBeUndefined()
  })
})

describe('generateNumber', () => {
  it('should return number when input is a number', () => {
    const values = [0, 42, -123, 3.1343e3, -0.001, Number.MAX_SAFE_INTEGER, Number.MIN_SAFE_INTEGER]

    for (const value of values) {
      expect(generateNumber(value)).toBe(value)
    }
  })

  it('should return undefined for special number values', () => {
    const values = [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NaN]

    for (const value of values) {
      expect(generateNumber(value)).toBeUndefined()
    }
  })

  it('should return undefined for non-number inputs', () => {
    expect(generateNumber(undefined)).toBeUndefined()
  })
})

describe('generateRdfResource', () => {
  it('should generate object with @rdf:resource attribute for valid string', () => {
    const value = 'https://example.com/resource'
    const expected = {
      '@rdf:resource': 'https://example.com/resource',
    }

    expect(generateRdfResource(value, generatePlainString)).toEqual(expected)
  })

  it('should generate object with @rdf:resource for mailto URI', () => {
    const value = 'mailto:admin@example.com'
    const expected = {
      '@rdf:resource': 'mailto:admin@example.com',
    }

    expect(generateRdfResource(value, generatePlainString)).toEqual(expected)
  })

  it('should trim whitespace via generate function', () => {
    const value = '  https://example.com/resource  '
    const expected = {
      '@rdf:resource': 'https://example.com/resource',
    }

    expect(generateRdfResource(value, generatePlainString)).toEqual(expected)
  })

  it('should return undefined for empty string', () => {
    expect(generateRdfResource('', generatePlainString)).toBeUndefined()
  })

  it('should return undefined for whitespace-only string', () => {
    expect(generateRdfResource('   ', generatePlainString)).toBeUndefined()
  })

  it('should return undefined for undefined value', () => {
    expect(generateRdfResource(undefined, generatePlainString)).toBeUndefined()
  })

  it('should work with custom generate function', () => {
    const customGenerate = (value: string | undefined): string | undefined => {
      if (!value) {
        return
      }

      return value.toUpperCase()
    }
    const value = 'https://example.com'
    const expected = {
      '@rdf:resource': 'HTTPS://EXAMPLE.COM',
    }

    expect(generateRdfResource(value, customGenerate)).toEqual(expected)
  })

  it('should return undefined when generate function returns undefined', () => {
    const alwaysUndefined = (): undefined => undefined
    const value = 'https://example.com'

    expect(generateRdfResource(value, alwaysUndefined)).toBeUndefined()
  })

  it('should return rdf:resource with empty string if generate function returns it', () => {
    const returnsEmpty = (): string => ''
    const value = 'https://example.com'
    const expected = {
      '@rdf:resource': '',
    }

    expect(generateRdfResource(value, returnsEmpty)).toEqual(expected)
  })

  it('should handle number values with generateNumber', () => {
    const value = 42
    const expected = {
      '@rdf:resource': 42,
    }

    expect(generateRdfResource(value, generateNumber)).toEqual(expected)
  })

  it('should preserve special characters in URIs', () => {
    const value = 'https://example.com/path?foo=bar&baz=qux#anchor'
    const expected = {
      '@rdf:resource': 'https://example.com/path?foo=bar&baz=qux#anchor',
    }

    expect(generateRdfResource(value, generatePlainString)).toEqual(expected)
  })
})

describe('createNamespaceResolver', () => {
  const createParser = (primary?: Array<keyof typeof namespaceUris>, stopNodes?: Array<string>) => {
    const createNamespaceOptions = createNamespaceResolver({
      namespaceUris,
      namespacePrefixes,
      primaryNamespaces: primary,
    })

    return (value: string) => {
      const namespaceOptions = createNamespaceOptions(value)
      const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: '@',
        stopNodes,
        ...namespaceOptions,
      })

      return namespaceOptions.addOwnNames(parser.parse(value), value)
    }
  }

  // One spelling per namespace, so a match can only come from folding.
  const parseFolded = (value: string) => {
    const createNamespaceOptions = createNamespaceResolver({
      namespaceUris: {
        ex: ['http://example.com/ns/'],
        urnex: ['urn:example:ns'],
      },
      namespacePrefixes: {
        'http://example.com/ns/': 'ex',
        'urn:example:ns': 'urnex',
      },
    })

    return new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@',
      ...createNamespaceOptions(value),
    }).parse(value)
  }

  it('should canonicalize an alternate prefix declared on the root', () => {
    const parse = createParser()
    const value = parse(
      '<rss xmlns:a10="http://www.w3.org/2005/Atom"><a10:title>Hello</a10:title></rss>',
    )
    const expected = { rss: { '@xmlns:a10': 'http://www.w3.org/2005/Atom', 'atom:title': 'Hello' } }

    expect(value).toEqual(expected)
  })

  it('should canonicalize an alternate prefix bound to a scheme-relative URI', () => {
    const parse = createParser()
    const value = parse(
      '<rss xmlns:c="//purl.org/rss/1.0/modules/content/"><c:encoded>Hello</c:encoded></rss>',
    )
    const expected = {
      rss: { '@xmlns:c': '//purl.org/rss/1.0/modules/content/', 'content:encoded': 'Hello' },
    }

    expect(value).toEqual(expected)
  })

  it('should canonicalize an alternate prefix bound to a scheme-relative https-only URI', () => {
    const uri = '//github.com/Podcastindex-org/podcast-namespace/blob/main/docs/1.0.md'
    const parse = createParser()
    const value = parse(`<rss xmlns:p="${uri}"><p:locked>yes</p:locked></rss>`)
    const expected = {
      rss: { '@xmlns:p': uri, 'podcast:locked': 'yes' },
    }

    expect(value).toEqual(expected)
  })

  it('should strip the prefix of a primary namespace', () => {
    const parse = createParser(['atom'])
    const value = parse(
      '<atom:feed xmlns:atom="http://www.w3.org/2005/Atom"><atom:id>x</atom:id></atom:feed>',
    )
    const expected = { feed: { '@xmlns:atom': 'http://www.w3.org/2005/Atom', id: 'x' } }

    expect(value).toEqual(expected)
  })

  it('should canonicalize an element that declares its own prefix', () => {
    const parse = createParser()
    const value = parse(
      '<rss><myns:encoded xmlns:myns="http://purl.org/rss/1.0/modules/content/">Hi</myns:encoded></rss>',
    )
    const expected = {
      rss: {
        'content:encoded': {
          '#text': 'Hi',
          '@xmlns:myns': 'http://purl.org/rss/1.0/modules/content/',
        },
      },
    }

    expect(value).toEqual(expected)
  })

  // Real feeds put another namespace's URI in the root's default and still write plain RSS or Atom.
  it('should keep unprefixed names under a recognized default namespace on the root', () => {
    const parse = createParser()
    const value = parse('<rss xmlns="http://search.yahoo.com/mrss/"><title>T</title></rss>')
    const expected = {
      rss: { '@xmlns': 'http://search.yahoo.com/mrss/', title: 'T' },
    }

    expect(value).toEqual(expected)
  })

  it('should add prefixed names to the subtree of a default namespace declared below the root', () => {
    const parse = createParser()
    const value = parse(
      '<rss><box xmlns="http://search.yahoo.com/mrss/"><title>T</title></box><title>R</title></rss>',
    )
    const box = {
      '@xmlns': 'http://search.yahoo.com/mrss/',
      title: 'T',
      'media:title': ['T'],
    }
    const expected = { rss: { box, 'media:box': [box], title: 'R' } }

    expect(value).toEqual(expected)
  })

  it('should add a prefixed name behind the copy that the feed prefixes', () => {
    const parse = createParser()
    const value = parse(
      '<rss><creator xmlns="http://purl.org/dc/elements/1.1/">A</creator><dc:creator>B</dc:creator></rss>',
    )
    const creator = {
      '#text': 'A',
      '@xmlns': 'http://purl.org/dc/elements/1.1/',
    }
    const expected = { rss: { creator, 'dc:creator': ['B', creator] } }

    expect(value).toEqual(expected)
  })

  it('should use the innermost of two nested default namespaces', () => {
    const parse = createParser()
    const value = parse(
      '<rss><box xmlns="http://search.yahoo.com/mrss/"><creator xmlns="http://purl.org/dc/elements/1.1/">A</creator><p xmlns="http://www.w3.org/1999/xhtml"><b>B</b></p></box></rss>',
    )
    const creator = {
      '#text': 'A',
      '@xmlns': 'http://purl.org/dc/elements/1.1/',
    }
    const box = {
      '@xmlns': 'http://search.yahoo.com/mrss/',
      creator,
      'dc:creator': [creator],
      p: { '@xmlns': 'http://www.w3.org/1999/xhtml', b: 'B' },
    }
    const expected = { rss: { box, 'media:box': [box] } }

    expect(value).toEqual(expected)
  })

  it('should add prefixed names inside a prefixed element that declares a default namespace', () => {
    const parse = createParser()
    const value = parse(
      '<rss><media:group xmlns="http://search.yahoo.com/mrss/"><title>T</title></media:group></rss>',
    )
    const expected = {
      rss: {
        'media:group': {
          '@xmlns': 'http://search.yahoo.com/mrss/',
          title: 'T',
          'media:title': ['T'],
        },
      },
    }

    expect(value).toEqual(expected)
  })

  it('should ignore a processing instruction before the root that declares a namespace', () => {
    const parse = createParser()
    const value = parse(
      '<?note xmlns="http://purl.org/dc/elements/1.1/"?><rss><item>A</item></rss>',
    )
    const expected = { item: 'A' }

    expect(value.rss).toEqual(expected)
  })

  it('should ignore a processing instruction that carries a namespace declaration', () => {
    const parse = createParser()
    const value = parse(
      '<rss><channel><?note xmlns="http://purl.org/dc/elements/1.1/"?><item>A</item></channel></rss>',
    )
    const expected = 'A'

    expect(value.rss.channel.item).toBe(expected)
  })

  const plainNamespaceUris = ['http://purl.org/rss/1.0/', 'rss', 'constructor', '__proto__']

  it.each(plainNamespaceUris)('should keep an item that declares %s as its namespace', (uri) => {
    const parse = createParser()
    const value = parse(`<rss><item xmlns="${uri}"><title>T</title></item></rss>`)
    const expected = { rss: { item: { '@xmlns': uri, title: 'T' } } }

    expect(value).toEqual(expected)
  })

  it('should keep a creator that declares another namespace on itself', () => {
    const parse = createParser()
    const value = parse('<rss><creator xmlns="https://example.com/ns">Ada</creator></rss>')
    const expected = {
      rss: { creator: { '#text': 'Ada', '@xmlns': 'https://example.com/ns' } },
    }

    expect(value).toEqual(expected)
  })

  it('should keep a link that declares another namespace on itself', () => {
    const parse = createParser()
    const value = parse(
      '<rss><link xmlns="http://www.w3.org/1999/xhtml" href="https://example.com"/></rss>',
    )
    const expected = {
      rss: { link: { '@xmlns': 'http://www.w3.org/1999/xhtml', '@href': 'https://example.com' } },
    }

    expect(value).toEqual(expected)
  })

  it('should keep a link that repeats the primary Atom namespace', () => {
    const parse = createParser(['atom'])
    const value = parse(
      '<feed xmlns="http://www.w3.org/2005/Atom"><link xmlns="http://www.w3.org/2005/Atom" href="https://example.com"/></feed>',
    )
    const expected = {
      feed: {
        '@xmlns': 'http://www.w3.org/2005/Atom',
        link: { '@xmlns': 'http://www.w3.org/2005/Atom', '@href': 'https://example.com' },
      },
    }

    expect(value).toEqual(expected)
  })

  it('should record a declaration whose attribute name is uppercased', () => {
    const parse = createParser()
    const value = parse(
      '<rss XMLNS:CUSTOM="http://purl.org/dc/elements/1.1/"><CUSTOM:creator>A</CUSTOM:creator></rss>',
    )
    const expected = {
      rss: { '@xmlns:custom': 'http://purl.org/dc/elements/1.1/', 'dc:creator': 'A' },
    }

    expect(value).toEqual(expected)
  })

  it('should resolve namespace URI variants when canonicalizing', () => {
    const parse = createParser()
    const value = parse(
      '<rss xmlns:a10="HTTPS://www.w3.org/2005/Atom/"><a10:title>Hello</a10:title></rss>',
    )
    const expected = {
      rss: { '@xmlns:a10': 'HTTPS://www.w3.org/2005/Atom/', 'atom:title': 'Hello' },
    }

    expect(value).toEqual(expected)
  })

  it('should merge two prefixes bound to the same namespace onto one canonical key', () => {
    const parse = createParser()
    const value = parse(
      '<rss xmlns:d1="http://purl.org/dc/elements/1.1/" xmlns:d2="https://purl.org/dc/elements/1.1/"><d1:creator>A</d1:creator><d2:creator>B</d2:creator></rss>',
    )
    const expected = {
      rss: {
        '@xmlns:d1': 'http://purl.org/dc/elements/1.1/',
        '@xmlns:d2': 'https://purl.org/dc/elements/1.1/',
        'dc:creator': ['A', 'B'],
      },
    }

    expect(value).toEqual(expected)
  })

  it('should leave unknown prefixes untouched', () => {
    const parse = createParser()
    const value = parse('<rss xmlns:foo="urn:unknown"><foo:bar>x</foo:bar></rss>')
    const expected = { rss: { '@xmlns:foo': 'urn:unknown', 'foo:bar': 'x' } }

    expect(value).toEqual(expected)
  })

  it('should canonicalize namespaced attribute names', () => {
    const parse = createParser()
    const value = parse(
      '<rss xmlns:rdf2="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><item rdf2:about="u"/></rss>',
    )
    const expected = {
      rss: {
        '@xmlns:rdf2': 'http://www.w3.org/1999/02/22-rdf-syntax-ns#',
        item: { '@rdf:about': 'u' },
      },
    }

    expect(value).toEqual(expected)
  })

  it('should seed a self-declared prefix so its stop node captures raw content', () => {
    const parse = createParser(undefined, ['*.content:encoded'])
    const value = `
      <rss>
        <myns:encoded xmlns:myns="http://purl.org/rss/1.0/modules/content/"><b>Hi</b></myns:encoded>
      </rss>
    `
    const expected = {
      rss: {
        'content:encoded': {
          '#text': '<b>Hi</b>',
          '@xmlns:myns': 'http://purl.org/rss/1.0/modules/content/',
        },
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should seed declarations spelled with single quotes and spacing', () => {
    const parse = createParser(undefined, ['*.content:encoded'])
    const value = `
      <rss>
        <myns:encoded xmlns:myns = 'http://purl.org/rss/1.0/modules/content/'><b>Hi</b></myns:encoded>
      </rss>
    `
    const expected = {
      rss: {
        'content:encoded': {
          '#text': '<b>Hi</b>',
          '@xmlns:myns': 'http://purl.org/rss/1.0/modules/content/',
        },
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should not seed a declaration past the scan cap', () => {
    const parse = createParser(undefined, ['*.content:encoded'])
    // The comment pushes the declaration past the 64KB seed window. The element still
    // renames, since its own declaration arrives with its attributes, but the stop node
    // missed it, so the content parses as structure instead of raw text.
    const value = `
      <rss>
        <!-- ${'x'.repeat(70000)} -->
        <myns:encoded xmlns:myns="http://purl.org/rss/1.0/modules/content/"><b>Hi</b></myns:encoded>
      </rss>
    `
    const expected = {
      rss: {
        'content:encoded': {
          b: 'Hi',
          '@xmlns:myns': 'http://purl.org/rss/1.0/modules/content/',
        },
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should fall back to a whole-document scan when no root element is found', () => {
    const createNamespaceOptions = createNamespaceResolver({ namespaceUris, namespacePrefixes })
    // Markup, but no element to anchor on, so the scan covers the whole string. Such a
    // document is not a feed and never reaches the parser in practice.
    const options = createNamespaceOptions('<!-- xmlns:a="http://purl.org/dc/elements/1.1/" -->')
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', ...options })
    const expected = { rss: { 'dc:title': 'T' } }

    expect(parser.parse('<rss><a:title>T</a:title></rss>')).toEqual(expected)
  })

  // A default namespace is an attribute value, which fast-xml-parser does not sanitize, so
  // `constructor` and `__proto__` reach the prefix table as keys. Answering with an inherited
  // member renames every element after the uri and the document stops being a feed.
  const inheritedMemberUris = ['constructor', '__proto__']

  it.each(inheritedMemberUris)('should not resolve %s to an inherited member', (uri) => {
    const options = createNamespaceResolver({ namespaceUris, namespacePrefixes })(
      `<rss xmlns="${uri}">`,
    )
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', ...options })
    const expected = { rss: { '@xmlns': uri, title: 'T' } }

    expect(parser.parse(`<rss xmlns="${uri}"><title>T</title></rss>`)).toEqual(expected)
  })

  it('should fall back to a whole-document scan when a comment never closes', () => {
    const createNamespaceOptions = createNamespaceResolver({ namespaceUris, namespacePrefixes })
    // The comment never closes, so no root can be found and the scan falls back to the
    // whole string.
    const options = createNamespaceOptions('<!-- xmlns:a="http://purl.org/dc/elements/1.1/"')
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@', ...options })
    const expected = { rss: { 'dc:title': 'T' } }

    expect(parser.parse('<rss><a:title>T</a:title></rss>')).toEqual(expected)
  })

  // The scan matches `xmlns:` case-sensitively, so an uppercased declaration is only seen
  // by the streaming recorder, after the element's own name was transformed; updateTag is
  // what repairs the name afterwards.
  it('should canonicalize a self-declared prefix the scan cannot see', () => {
    const parse = createParser()
    const value =
      '<rss><FOO:creator XMLNS:FOO="http://purl.org/dc/elements/1.1/">A</FOO:creator></rss>'
    const expected = {
      rss: {
        'dc:creator': { '#text': 'A', '@xmlns:foo': 'http://purl.org/dc/elements/1.1/' },
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should let a real declaration replace a seeded guess', () => {
    const parse = createParser()
    const value = `
      <rss xmlns:custom="http://search.yahoo.com/mrss/">
        <item>
          <note><![CDATA[ xmlns:custom="http://purl.org/dc/elements/1.1/" ]]></note>
          <custom:title>T</custom:title>
        </item>
      </rss>
    `
    const expected = {
      rss: {
        '@xmlns:custom': 'http://search.yahoo.com/mrss/',
        item: {
          note: ' xmlns:custom="http://purl.org/dc/elements/1.1/" ',
          'media:title': 'T',
        },
      },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should ignore a declaration-shaped string before the root element', () => {
    const parse = createParser(['rdf'])
    const value = `
      <!-- xmlns:rdf="http://purl.org/dc/elements/1.1/" -->
      <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
        <channel>T</channel>
      </rdf:RDF>
    `

    expect(Object.keys(parse(value) as Record<string, unknown>)).toContain('rdf')
  })

  it('should not leak declarations between parses', () => {
    const parse = createParser()
    parse('<rss xmlns:a10="http://www.w3.org/2005/Atom"><a10:title>x</a10:title></rss>')
    const value = parse('<rss><a10:title>y</a10:title></rss>')
    const expected = { rss: { 'a10:title': 'y' } }

    expect(value).toEqual(expected)
  })

  it('should resolve a URI declared with https when the list has http', () => {
    const value = '<rss xmlns:e="https://example.com/ns/"><e:title>T</e:title></rss>'
    const expected = { rss: { '@xmlns:e': 'https://example.com/ns/', 'ex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve a URI declared with a leading www.', () => {
    const value = '<rss xmlns:e="http://www.example.com/ns/"><e:title>T</e:title></rss>'
    const expected = { rss: { '@xmlns:e': 'http://www.example.com/ns/', 'ex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve a URI declared without its trailing slash', () => {
    const value = '<rss xmlns:e="http://example.com/ns"><e:title>T</e:title></rss>'
    const expected = { rss: { '@xmlns:e': 'http://example.com/ns', 'ex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve a URI declared with a trailing hash', () => {
    const value = '<rss xmlns:e="http://example.com/ns#"><e:title>T</e:title></rss>'
    const expected = { rss: { '@xmlns:e': 'http://example.com/ns#', 'ex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve a urn URI as declared', () => {
    const value = '<rss xmlns:u="urn:example:ns"><u:title>T</u:title></rss>'
    const expected = { rss: { '@xmlns:u': 'urn:example:ns', 'urnex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should not fold a trailing slash on a urn URI', () => {
    const value = '<rss xmlns:u="urn:example:ns/"><u:title>T</u:title></rss>'
    const expected = { rss: { '@xmlns:u': 'urn:example:ns/', 'u:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve a URI declared without a scheme', () => {
    const value = '<rss xmlns:e="example.com/ns/"><e:title>T</e:title></rss>'
    const expected = { rss: { '@xmlns:e': 'example.com/ns/', 'ex:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should not fold more than one trailing slash', () => {
    const uri = `http://example.com/ns${'/'.repeat(100000)}`
    const value = `<rss xmlns:e="${uri}"><e:title>T</e:title></rss>`
    const expected = { rss: { '@xmlns:e': uri, 'e:title': 'T' } }

    expect(parseFolded(value)).toEqual(expected)
  })

  it('should resolve Dublin Core declared with a slash and a hash', () => {
    const parse = createParser()
    const value = '<rss xmlns:d="http://purl.org/dc/elements/1.1/#"><d:creator>A</d:creator></rss>'
    const expected = {
      rss: { '@xmlns:d': 'http://purl.org/dc/elements/1.1/#', 'dc:creator': 'A' },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should resolve Dublin Core declared with a hash in place of the slash', () => {
    const parse = createParser()
    const value = '<rss xmlns:d="http://purl.org/dc/elements/1.1#"><d:creator>A</d:creator></rss>'
    const expected = {
      rss: { '@xmlns:d': 'http://purl.org/dc/elements/1.1#', 'dc:creator': 'A' },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should resolve W3C Geo declared without www. and its hash', () => {
    const parse = createParser()
    const value = '<rss xmlns:g="http://w3.org/2003/01/geo/wgs84_pos"><g:lat>1</g:lat></rss>'
    const expected = {
      rss: { '@xmlns:g': 'http://w3.org/2003/01/geo/wgs84_pos', 'geo:lat': 1 },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should resolve Atom declared with no slashes after the scheme', () => {
    const parse = createParser()
    const value = '<rss xmlns:a="http:www.w3.org/2005/Atom"><a:title>T</a:title></rss>'
    const expected = {
      rss: { '@xmlns:a': 'http:www.w3.org/2005/Atom', 'atom:title': 'T' },
    }

    expect(parse(value)).toEqual(expected)
  })

  it('should strip the prefix of a primary namespace declared with a folded spelling', () => {
    const parse = createParser(['dc'])
    const value = '<dc:title xmlns:dc="http://purl.org/dc/elements/1.1#">T</dc:title>'
    const expected = { title: { '#text': 'T', '@xmlns:dc': 'http://purl.org/dc/elements/1.1#' } }

    expect(parse(value)).toEqual(expected)
  })
})

describe('hasNamespaceDeclaration', () => {
  const uris = ['http://www.w3.org/2005/Atom']

  it('should return true for a default namespace declaration', () => {
    const value = '<feed xmlns="http://www.w3.org/2005/Atom"></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return true for a prefixed namespace declaration', () => {
    const value = '<atom:feed xmlns:atom="http://www.w3.org/2005/Atom"></atom:feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return true for a single-quoted declaration', () => {
    const value = "<feed xmlns='http://www.w3.org/2005/Atom'></feed>"

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return true for a declaration with spaces around the equals sign', () => {
    const value = '<feed xmlns = "http://www.w3.org/2005/Atom"></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return true for a declaration in a folded spelling', () => {
    const value = '<feed xmlns="HTTPS://W3.ORG/2005/Atom/"></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return false for a bare xmlns word followed by a later attribute holding the URI', () => {
    const value =
      '<feed><summary>Set xmlns on the root.</summary><link href="http://www.w3.org/2005/Atom"/></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(false)
  })

  it('should return true for a declaration after another namespace', () => {
    const value =
      '<feed xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns="http://www.w3.org/2005/Atom"></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })

  it('should return false for a declaration of a longer URI', () => {
    const value = '<feed xmlns="http://www.w3.org/2005/Atomic"></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(false)
  })

  it('should return false for the URI outside a declaration', () => {
    const value = '<feed><link href="http://www.w3.org/2005/Atom"/></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(false)
  })

  it('should return false for an unclosed declaration value', () => {
    const value = '<feed xmlns="http://www.w3.org/2005/Atom><title>Feed</title></feed>'

    expect(hasNamespaceDeclaration(value, uris)).toBe(false)
  })

  it('should handle a long run of xmlns tokens', () => {
    const value = `<feed ${'xmlns:'.repeat(1000000)} xmlns="http://www.w3.org/2005/Atom"></feed>`

    expect(hasNamespaceDeclaration(value, uris)).toBe(true)
  })
})

describe('parseJsonObject', () => {
  it('should return object unchanged when input is object', () => {
    const value = {
      title: 'Test',
      count: 42,
    }

    expect(parseJsonObject(value)).toEqual(value)
  })

  it('should parse valid JSON string', () => {
    const value = '{"title":"Test","count":42}'
    const expected = {
      title: 'Test',
      count: 42,
    }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should parse JSON string with whitespace on start', () => {
    const value = '  {"title":"Test"}'
    const expected = { title: 'Test' }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should parse JSON string with whitespace on end', () => {
    const value = '{"title":"Test"}  '
    const expected = { title: 'Test' }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should parse JSON string with whitespace on both ends', () => {
    const value = '  {"title":"Test"}  '
    const expected = { title: 'Test' }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should parse JSON string prefixed with a BOM', () => {
    const value = '\ufeff{"title":"Test"}'
    const expected = { title: 'Test' }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should parse JSON string with a BOM and surrounding whitespace', () => {
    const value = '\ufeff  {"title":"Test"}  '
    const expected = { title: 'Test' }

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should return undefined for array string', () => {
    const value = '[1,2,3]'

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should return undefined for array string with whitespace', () => {
    const value = '   [1,2,3]   '

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should return undefined for XML string', () => {
    const value = '<rss><channel><title>Test</title></channel></rss>'

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should return undefined for plain text', () => {
    const value = 'not json'

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should parse empty JSON object string', () => {
    const value = '{}'
    const expected = {}

    expect(parseJsonObject(value)).toEqual(expected)
  })

  it('should return undefined for malformed JSON', () => {
    const value = '{"title":"Test"'

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should return undefined for empty string', () => {
    const value = ''

    expect(parseJsonObject(value)).toBeUndefined()
  })

  it('should return undefined for non-object inputs', () => {
    expect(parseJsonObject(123)).toBeUndefined()
    expect(parseJsonObject(true)).toBeUndefined()
    expect(parseJsonObject(null)).toBeUndefined()
    expect(parseJsonObject(undefined)).toBeUndefined()
    expect(parseJsonObject([1, 2, 3])).toBeUndefined()
  })
})
