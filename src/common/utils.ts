import { decodeHTMLStrict } from 'entities'
import type { XMLBuilder } from 'fast-xml-parser'
import {
  coerceBoolean,
  coerceNumber,
  coerceSingular,
  foldUri,
  isBoolean,
  isFiniteNumber,
  isJsonLike,
  isNonEmptyString,
  isNumber,
  isPlainObject,
  isPresent,
  isString,
  isValidDate,
  parseJson,
  setKey,
  trimObject,
  trimString,
} from 'trousse'
import type { namespaceUris } from './config.js'
import type {
  DateAny,
  DateLike,
  GenerateUtil,
  ParseUtilExact,
  Unreliable,
  XmlStylesheet,
} from './types.js'

type NamespaceHooks = {
  transformTagName: (name: string) => string
  transformAttributeName: (name: string) => string
  attributeValueProcessor: (attrName: string, value: unknown) => unknown
  updateTag: (tagName: string) => string
}

type NamespaceHooksFactory = (document?: string) => NamespaceHooks

type NamespaceResolverOptions = {
  namespacePrefixes: Record<string, string>
  primaryNamespaces?: Array<keyof typeof namespaceUris>
}

type GenerateXmlOptions = {
  stylesheets?: Array<XmlStylesheet>
}

export const isNonEmptyStringOrNumber = (value: Unreliable): value is string | number => {
  return isNumber(value) || isNonEmptyString(value)
}

export const isXmlAttributeKey = (key: string): boolean => {
  // Matches the `@` (charCode 64) from attributeNamePrefix in config.ts.
  return key.charCodeAt(0) === 64
}

export const retrieveText = (value: Unreliable): Unreliable => {
  return value?.['#text'] ?? value
}

export const retrieveRdfResourceOrText = <T>(
  value: Unreliable,
  parse: (value: Unreliable) => T | undefined,
): T | undefined => {
  if (isPlainObject(value)) {
    const rdfResource = parse(value['@rdf:resource'])

    if (isPresent(rdfResource)) {
      return rdfResource
    }

    const resource = parse(value['@resource'])

    if (isPresent(resource)) {
      return resource
    }
  }

  return parse(retrieveText(value))
}

export const trimArray = <T, R = T>(
  value: Array<T> | undefined,
  parse?: ParseUtilExact<R>,
): Array<R> | undefined => {
  if (!Array.isArray(value) || value.length === 0) {
    return
  }

  // Do not re-create the array if all elements are present and no parsing is required.
  if (!parse) {
    let needsTrimming = false

    for (const item of value) {
      if (!isPresent(item)) {
        needsTrimming = true
        break
      }
    }

    if (!needsTrimming) {
      return value as Array<T & R>
    }
  }

  const result: Array<R> = []

  for (const element of value) {
    const item = parse ? parse(element) : element

    if (isPresent(item)) {
      result.push(item as R)
    }
  }

  if (result.length === 0) {
    return
  }

  return result
}

const cdataStartTag = '<![CDATA['
const cdataEndTag = ']]>'
const commentStartTag = '<!--'
const commentEndTag = '-->'

export const hasEntities = (text: string): boolean => {
  const ampIndex = text.indexOf('&')
  return ampIndex !== -1 && text.indexOf(';', ampIndex) !== -1
}

const stripComments = (text: string): string => {
  let result = ''
  let lastIndex = 0
  let commentIndex = text.indexOf(commentStartTag)
  let cdataIndex = text.indexOf(cdataStartTag)
  let cdataEndIndex = text.indexOf(cdataEndTag)

  while (commentIndex !== -1 || cdataIndex !== -1) {
    // Comment markers inside CDATA are character data, not XML comments.
    if (commentIndex !== -1 && (cdataIndex === -1 || commentIndex < cdataIndex)) {
      result += text.slice(lastIndex, commentIndex)
      const endIndex = text.indexOf(commentEndTag, commentIndex + commentStartTag.length)

      if (endIndex === -1) {
        return text
      }

      lastIndex = endIndex + commentEndTag.length

      if (cdataIndex !== -1 && cdataIndex < lastIndex) {
        cdataIndex = text.indexOf(cdataStartTag, lastIndex)
      }
      if (cdataEndIndex !== -1 && cdataEndIndex < lastIndex) {
        cdataEndIndex = text.indexOf(cdataEndTag, lastIndex)
      }
      commentIndex = text.indexOf(commentStartTag, lastIndex)
      continue
    }

    if (cdataEndIndex !== -1 && cdataEndIndex < cdataIndex + cdataStartTag.length) {
      cdataEndIndex = text.indexOf(cdataEndTag, cdataIndex + cdataStartTag.length)
    }

    if (cdataEndIndex === -1) {
      // Malformed CDATA: keep scanning the remainder as ordinary text.
      cdataIndex = text.indexOf(cdataStartTag, cdataIndex + cdataStartTag.length)
      continue
    }

    const nextIndex = cdataEndIndex + cdataEndTag.length
    if (commentIndex !== -1 && commentIndex < nextIndex) {
      commentIndex = text.indexOf(commentStartTag, nextIndex)
    }
    cdataIndex = text.indexOf(cdataStartTag, nextIndex)
    cdataEndIndex = text.indexOf(cdataEndTag, nextIndex)
  }

  result += text.slice(lastIndex)

  return result
}

const decodeEntities = (text: string): string => {
  return hasEntities(text) ? decodeHTMLStrict(text) : text
}

// Per XML spec, CDATA content should be passed through verbatim without entity decoding. Text
// outside CDATA should have entities decoded normally.
const decodeWithCdata = (text: string): string => {
  let currentIndex = text.indexOf(cdataStartTag)

  if (currentIndex === -1) {
    return decodeEntities(text)
  }

  let result = ''
  let lastIndex = 0

  while (currentIndex !== -1) {
    result += decodeEntities(text.slice(lastIndex, currentIndex))

    const endIndex = text.indexOf(cdataEndTag, currentIndex + cdataStartTag.length)

    if (endIndex === -1) {
      return decodeEntities(text)
    }

    result += text.slice(currentIndex + cdataStartTag.length, endIndex)
    lastIndex = endIndex + cdataEndTag.length
    currentIndex = text.indexOf(cdataStartTag, lastIndex)
  }

  result += decodeEntities(text.slice(lastIndex))

  return result
}

// Skips entity decoding and comment stripping, for JSON Feed's `content_html` and Atom's xhtml
// constructs, where a `&lt;` or a `<!--` is payload, not encoding.
export const parseVerbatimString: ParseUtilExact<string> = (value) => {
  if (isString(value)) {
    if (!value) {
      return
    }

    return trimString(value)
  }

  if (isNumber(value)) {
    return value.toString()
  }
}

export const parseString: ParseUtilExact<string> = (value) => {
  if (isString(value)) {
    return parseVerbatimString(decodeWithCdata(stripComments(value)))
  }

  return parseVerbatimString(value)
}

// A raw XML value still carries its CDATA markers, comments and entities, so a string is read
// through parseString before it is coerced.
export const parseNumber: ParseUtilExact<number> = (value) => {
  if (isString(value)) {
    return coerceNumber(parseString(value))
  }

  return coerceNumber(value)
}

const yesRegex = /^\p{White_Space}*yes\p{White_Space}*$/iu

export const parseBoolean: ParseUtilExact<boolean> = (value) => {
  if (isString(value)) {
    return coerceBoolean(parseString(value))
  }

  return coerceBoolean(value)
}

export const parseWordBoolean = (value: Unreliable, wordRegex: RegExp): boolean | undefined => {
  const boolean = parseBoolean(value)

  if (boolean !== undefined) {
    return boolean
  }

  if (!isString(value)) {
    return
  }

  const string = parseString(value)

  if (string) {
    return wordRegex.test(string)
  }
}

export const parseYesNoBoolean: ParseUtilExact<boolean> = (value) => {
  return parseWordBoolean(value, yesRegex)
}

export const parseDate = (
  value: Unreliable,
  parseDateFn?: (raw: string) => DateAny,
): DateAny | undefined => {
  const raw = parseString(value)

  if (raw === undefined) {
    return
  }

  return parseDateFn ? parseDateFn(raw) : raw
}

export const parseArray: ParseUtilExact<Array<Unreliable>> = (value) => {
  if (Array.isArray(value)) {
    return value
  }

  if (!isPlainObject(value)) {
    return
  }

  const keys = Object.keys(value)

  if (keys.length === 0) {
    return
  }

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]
    const n = Number(key)

    if (!Number.isInteger(n) || n !== i) {
      return
    }
  }

  return Object.values(value)
}

export const parseArrayOf = <R>(
  value: Unreliable,
  parse: ParseUtilExact<R>,
  limit?: number,
): Array<R> | undefined => {
  let array = parseArray(value)

  if (!array && isPresent(value)) {
    array = [value]
  }

  if (array) {
    const isUnlimited = limit === undefined || limit < 0

    return trimArray(isUnlimited ? array : array.slice(0, limit), parse)
  }
}

export const parseSingular = <T>(value: T | Array<T>): T | undefined => {
  return coerceSingular(value)
}

export const parseSingularOf = <R>(value: Unreliable, parse: ParseUtilExact<R>): R | undefined => {
  return parse(parseSingular(value))
}

export const parseCsvOf = <T>(
  value: Unreliable,
  parse: ParseUtilExact<T>,
): Array<T> | undefined => {
  return trimArray(parseString(value)?.split(','), parse)
}

export const generateCsvOf = <T>(
  value: Array<T> | undefined,
  generate?: GenerateUtil<T>,
): string | undefined => {
  return trimArray(value, generate)?.join()
}

export const generateXmlStylesheet = (stylesheet: XmlStylesheet): string | undefined => {
  const generated = trimObject({
    type: generatePlainString(stylesheet.type),
    href: generatePlainString(stylesheet.href),
    title: generatePlainString(stylesheet.title),
    media: generatePlainString(stylesheet.media),
    charset: generatePlainString(stylesheet.charset),
    alternate: generateYesNoBoolean(stylesheet.alternate),
  })

  if (!generated) {
    return
  }

  let attributes = ''

  // biome-ignore lint/suspicious/noForIn: Plain object; avoids per-call Object.keys allocation.
  for (const key in generated) {
    const value = generated[key as keyof typeof generated]
    if (value !== undefined) {
      attributes += ` ${key}="${value}"`
    }
  }

  return `<?xml-stylesheet${attributes}?>`
}

// Matches the entities the builder writes, and first the places where one is the author's text: a
// CDATA section, and a single-quoted attribute value in raw xhtml.
const aposEntityRegex = /<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|=\s*'[^'<]*'|&apos;/g
// The characters XML 1.0 allows in no document, not even as a character reference.
// See: https://www.w3.org/TR/xml/#charsets.
// biome-ignore lint/suspicious/noControlCharactersInRegex: These characters are the ones replaced.
const forbiddenCharsRegex = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g

export const replaceForbiddenChars = (value: string): string => {
  return value.replace(forbiddenCharsRegex, '\uFFFD')
}

export const generateXml = (
  builder: XMLBuilder,
  value: string,
  options?: GenerateXmlOptions,
): string => {
  let body = builder.build(value)

  if (body.includes('&apos;')) {
    body = body.replace(aposEntityRegex, (match) => {
      return match === '&apos;' ? "'" : match
    })
  }

  body = replaceForbiddenChars(body)

  let declaration = '<?xml version="1.0" encoding="utf-8"?>'

  if (options?.stylesheets?.length) {
    for (const stylesheetObject of options.stylesheets) {
      const stylesheetString = generateXmlStylesheet(stylesheetObject)

      if (stylesheetString) {
        declaration += `\n${stylesheetString}`
      }
    }
  }

  return `${declaration}\n${body}`
}

// The zone is a name, an offset right after the time, or an offset later on, as in
// `Mar 26 06:13:55 2018 -0400`. Date skips a name in brackets, so `15:02 (UTC)` has no zone.
const zoneRegex =
  /[\d\s](?:z|utc?|gmt|[ecmp][sd]t)(?![a-z])|:\d{1,2}(?:\.\d+)?\s*(?:[ap]m\s*)?[+-]\d|[\s)][+-]\d{1,2}(?::?\d{2})?(?![\d-])/i
const isoDateRegex = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/
const xsdDateRegex = /^\d{4}-\d{2}-\d{2}(?:Z|[+-]\d{2}:\d{2})?$/

// Date reads a string that names no zone in the zone of the machine it runs on, except an ISO date
// with no time, which it reads as UTC.
const isSameInstantEverywhere = (value: string): boolean => {
  return isoDateRegex.test(value) || zoneRegex.test(value)
}

const generateDate = (
  value: DateLike | undefined,
  format: (date: Date) => string,
): string | undefined => {
  if (!isPresent(value)) {
    return
  }

  const isStringValue = isString(value)

  if (isStringValue && !isNonEmptyString(value)) {
    return
  }

  if (isStringValue && !isSameInstantEverywhere(value)) {
    return value
  }

  const date = isStringValue ? new Date(value) : value

  if (isValidDate(date)) {
    return format(date)
  }

  if (isStringValue) {
    return value
  }
}

export const generateRfc822Date: GenerateUtil<DateLike> = (value) => {
  return generateDate(value, (date) => date.toUTCString())
}

// RFC 3339 accepts the `T` separator that toISOString writes.
export const generateRfc3339Date: GenerateUtil<DateLike> = (value) => {
  return generateDate(value, (date) => date.toISOString())
}

// W3C-DTF allows a year, a month or a day on its own, so such a string is already complete.
export const generateW3cdtfDate: GenerateUtil<DateLike> = (value) => {
  if (isString(value) && isoDateRegex.test(value)) {
    return value
  }

  return generateRfc3339Date(value)
}

// For a field typed xs:date or xs:dateTime. An xs:date may name a zone, and it stands for the whole
// day, so a time added to it would turn it into one instant.
// See: https://www.w3.org/TR/xmlschema-2/#date.
export const generateXsdDate: GenerateUtil<DateLike> = (value) => {
  if (isString(value) && xsdDateRegex.test(value)) {
    return value
  }

  return generateRfc3339Date(value)
}

export const generateBoolean: GenerateUtil<boolean> = (value) => {
  if (isBoolean(value)) {
    return value
  }
}

export const generateYesNoBoolean: GenerateUtil<boolean> = (value) => {
  if (!isBoolean(value)) {
    return
  }

  return value ? 'yes' : 'no'
}

export const detectNamespaces = (value: unknown, recursive = false): Set<string> => {
  const namespaces = new Set<string>()
  const seenKeys = recursive ? new Set<string>() : undefined

  const traverse = (current: unknown): void => {
    if (Array.isArray(current)) {
      for (const item of current) {
        traverse(item)
      }

      return
    }

    if (isPlainObject(current)) {
      // biome-ignore lint/suspicious/noForIn: Plain object; avoids per-call Object.keys allocation.
      for (const key in current) {
        // A repeated key adds no prefix of its own, but its value can still hold a new one.
        if (!seenKeys?.has(key)) {
          seenKeys?.add(key)

          const keyWithoutAt = isXmlAttributeKey(key) ? key.slice(1) : key
          const colonIndex = keyWithoutAt.indexOf(':')

          if (colonIndex > 0) {
            namespaces.add(keyWithoutAt.slice(0, colonIndex))
          }
        }

        if (recursive) {
          traverse(current[key])
        }
      }
    }
  }

  traverse(value)

  return namespaces
}

const cdataSpecialCharsRegex = /[<>&]|]]>/

export const generateCdataString: GenerateUtil<string> = (value) => {
  if (!isNonEmptyString(value)) {
    return
  }

  if (cdataSpecialCharsRegex.test(value)) {
    return { '#cdata': value.trim() }
  }

  return value.trim()
}

export const generateTextOrCdataString: GenerateUtil<string> = (value) => {
  const result = generateCdataString(value)

  if (!result || isPlainObject(result)) {
    return result
  }

  return { '#text': result }
}

export const generatePlainString: GenerateUtil<string> = (value) => {
  if (!isNonEmptyString(value)) {
    return
  }

  return value.trim()
}

export const generateNumber: GenerateUtil<number> = (value) => {
  if (isFiniteNumber(value)) {
    return value
  }
}

export const generateRdfResource = <T, R>(
  value: T,
  generate: (value: T) => R | undefined,
): { '@rdf:resource': R } | undefined => {
  const rdfResource = generate(value)

  if (!isPresent(rdfResource)) {
    return
  }

  return {
    '@rdf:resource': rdfResource,
  }
}

export const generateNamespaceAttrs = (
  value: Unreliable,
  namespaceUris: Record<string, Array<string>>,
): Record<string, string> | undefined => {
  if (!isPlainObject(value)) {
    return
  }

  let namespaceAttrs: Record<string, string> | undefined
  const valueNamespaces = detectNamespaces(value, true)

  // biome-ignore lint/suspicious/noForIn: Plain object; avoids per-call Object.keys allocation.
  for (const prefix in namespaceUris) {
    if (!valueNamespaces.has(prefix)) {
      continue
    }

    if (!namespaceAttrs) {
      namespaceAttrs = {}
    }

    setKey(namespaceAttrs, `@xmlns:${prefix}`, namespaceUris[prefix][0])
  }

  return namespaceAttrs
}

const reservedPrefixes = ['xmlns', 'xml']

// Read from right after an `xmlns` token: an optional prefix, then the quoted value. An attribute
// value cannot hold `<`, so a stray quote never reads past the next tag.
const declarationValueRegex = /(?::[\w.-]*)?\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/y

type UriSets = {
  exact: Set<string>
  folded: Set<string>
}

// Callers pass the same config lists on every call, so each list is folded once.
const uriSetsCache = new WeakMap<Array<string>, UriSets>()

// Whether the document declares one of the URIs as a namespace, in any spelling the fold covers.
// Most declarations spell a listed URI as written, so the exact lookup spares them the fold.
export const hasNamespaceDeclaration = (document: string, uris: Array<string>): boolean => {
  let uriSets = uriSetsCache.get(uris)

  if (!uriSets) {
    uriSets = {
      exact: new Set(uris.map((uri) => uri.toLowerCase())),
      folded: new Set(uris.map(foldUri)),
    }
    uriSetsCache.set(uris, uriSets)
  }

  let index = document.indexOf('xmlns')

  while (index !== -1) {
    declarationValueRegex.lastIndex = index + 5
    const match = declarationValueRegex.exec(document)

    if (match) {
      const value = match[1] ?? match[2]

      if (uriSets.exact.has(value.trim().toLowerCase())) {
        return true
      }

      if (uriSets.folded.has(foldUri(value))) {
        return true
      }
    }

    index = document.indexOf('xmlns', index + 5)
  }

  return false
}

// Renames prefixes during the parse, since stop nodes match on the renamed names. An element that
// declares its own prefix is named before its attributes are read, so updateTag renames it again.
// The map is flat and first-wins: a prefix bound again deeper in the document keeps its first URI.
export const createNamespaceResolver = (
  options: NamespaceResolverOptions,
): NamespaceHooksFactory => {
  const { namespacePrefixes } = options
  const primaryNamespaces: Array<string> = options.primaryNamespaces ?? []

  const exactPrefixes: Record<string, string> = Object.create(null)
  const foldedPrefixes: Record<string, string> = Object.create(null)

  for (const [uri, prefix] of Object.entries(namespacePrefixes)) {
    // The elements of a primary namespace go unprefixed.
    const canonical = primaryNamespaces.includes(prefix) ? '' : prefix

    setKey(exactPrefixes, uri.toLowerCase(), canonical)
    setKey(foldedPrefixes, foldUri(uri), canonical)
  }

  // Undefined means the URI is not recognized. Most declarations spell a listed URI as written, so
  // the exact lookup spares them the fold.
  const resolveUri = (uri: string): string | undefined => {
    return exactPrefixes[uri.trim().toLowerCase()] ?? foldedPrefixes[foldUri(uri)]
  }

  // Far above the deepest alternate-prefix declaration observed in real feeds.
  const seedScanLimit = 65536

  // Everything before the root element is a comment, a processing instruction or a doctype, none of
  // which can carry a declaration. A document with no root is not a feed and never reaches the
  // parser. The scan then starts at the beginning.
  const findRootIndex = (document: string): number => {
    let index = document.indexOf('<')

    while (index !== -1) {
      const marker = document.charCodeAt(index + 1)

      // A letter or underscore starts a tag name, so this is the root.
      if (marker !== 63 && marker !== 33) {
        return index
      }

      const end = document.startsWith('<!--', index)
        ? document.indexOf('-->', index)
        : document.indexOf('>', index)

      if (end === -1) {
        return -1
      }

      index = document.indexOf('<', end)
    }

    return -1
  }

  // Every declaration a document makes lives in this call, so nothing survives the parse it belongs
  // to and no state can leak into the next document.
  return (document?: string) => {
    const prefixMap = new Map<string, string>()
    const seededPrefixes = new Set<string>()
    let defaultCanonical: string | undefined
    // Stays false while every declaration binds its conventional prefix, which keeps the per-tag
    // work at a single boolean check for the overwhelming majority of feeds.
    let hasRemapping = false
    let tagsSeen = 0

    const recordPrefix = (prefix: string, uri: string) => {
      if (!prefixMap.has(prefix)) {
        const canonical = resolveUri(uri)

        if (canonical !== undefined) {
          prefixMap.set(prefix, canonical)

          if (canonical !== prefix) {
            hasRemapping = true
          }
        }
      }
    }

    // Stop nodes are matched before an element's own attributes are read, so the map is seeded from
    // the raw document. A default `xmlns` is not seeded: it cannot be scoped without parsing. The
    // scan starts at the root, whose name is resolved before a later declaration could repair it.
    if (document) {
      // Real documents declare alternate prefixes at the top, so scanning only the head keeps the
      // cost flat on multi-megabyte feeds. An alternate past the cap is found in document order.
      const head = document.length > seedScanLimit ? document.slice(0, seedScanLimit) : document

      // indexOf jumps from one `xmlns:` occurrence to the next, and the sticky regex then reads
      // the `prefix="uri"` pair at that spot, so no regex ever scans the document itself.
      const declarationTailRegex = /([\w.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/y

      let index = head.indexOf('xmlns:', findRootIndex(head))

      while (index !== -1) {
        declarationTailRegex.lastIndex = index + 6
        const match = declarationTailRegex.exec(head)

        if (match) {
          const prefix = match[1].toLowerCase()

          recordPrefix(prefix, match[2] ?? match[3])
          seededPrefixes.add(prefix)
        }

        index = head.indexOf('xmlns:', match ? declarationTailRegex.lastIndex : index + 6)
      }
    }

    const recordDeclaration = (rawAttrName: string, value: unknown) => {
      // Anything not starting with "x" cannot be an xmlns declaration; bail before the string
      // comparisons since this runs for every attribute in the document. The name arrives as
      // written, so both cases are checked.
      const firstCharCode = rawAttrName.charCodeAt(0)

      if ((firstCharCode !== 120 && firstCharCode !== 88) || !isString(value)) {
        return
      }

      const attrName = rawAttrName.toLowerCase()

      if (attrName === 'xmlns') {
        // Only the root's default namespace is honored. The parser cannot scope a deeper one to its
        // subtree, and applied document wide it renames every later element: a channel holding
        // `<atom:link xmlns="...atom"/>` would lose the items after it.
        if (tagsSeen === 1 && defaultCanonical === undefined) {
          defaultCanonical = resolveUri(value)

          if (defaultCanonical) {
            hasRemapping = true
          }
        }

        return
      }

      if (attrName.startsWith('xmlns:')) {
        const prefix = attrName.slice(6)

        // A seeded entry is a guess read out of the raw text. The parser reporting the declaration
        // is the document itself, so it replaces the guess.
        if (seededPrefixes.delete(prefix)) {
          prefixMap.delete(prefix)
        }

        recordPrefix(prefix, value)
      }
    }

    const transformName = (name: string, useDefault: boolean): string => {
      const lowered = name.toLowerCase()

      if (!hasRemapping) {
        return lowered
      }

      const colonIndex = lowered.indexOf(':')

      if (colonIndex === -1) {
        if (useDefault && defaultCanonical) {
          return `${defaultCanonical}:${lowered}`
        }

        return lowered
      }

      const prefix = lowered.slice(0, colonIndex)

      if (reservedPrefixes.includes(prefix)) {
        return lowered
      }

      const canonical = prefixMap.get(prefix)

      if (canonical === undefined) {
        return lowered
      }

      const local = lowered.slice(colonIndex + 1)

      return canonical ? `${canonical}:${local}` : local
    }

    const transformTagName = (name: string) => {
      tagsSeen++

      return transformName(name, true)
    }

    // The parser hands attribute names in with the `@` marker already applied.
    const transformAttributeName = (name: string) => `@${transformName(name.slice(1), false)}`

    const attributeValueProcessor = (attrName: string, value: unknown) => {
      recordDeclaration(attrName, value)

      return value
    }

    // Re-canonicalize with the now-complete maps: a name transformed before its own element's
    // declarations were read gets its final form here. The name arrives already lowercased and
    // usually already canonical, so every unchanged path returns the same string without
    // allocating.
    const updateTag = (tagName: string) => {
      if (!hasRemapping) {
        return tagName
      }

      const colonIndex = tagName.indexOf(':')

      if (colonIndex === -1) {
        return defaultCanonical ? `${defaultCanonical}:${tagName}` : tagName
      }

      const prefix = tagName.slice(0, colonIndex)
      const canonical = prefixMap.get(prefix)

      if (canonical === undefined || canonical === prefix) {
        return tagName
      }

      const local = tagName.slice(colonIndex + 1)

      return canonical ? `${canonical}:${local}` : local
    }

    return { transformTagName, transformAttributeName, attributeValueProcessor, updateTag }
  }
}

export const parseJsonObject = (value: unknown): unknown => {
  if (isPlainObject(value)) {
    return value
  }

  if (!isNonEmptyString(value) || !isJsonLike(value)) {
    return
  }

  const parsed = parseJson(value)

  if (isPlainObject(parsed)) {
    return parsed
  }
}
