import { decodeHTMLStrict } from 'entities'
import type { XMLBuilder } from 'fast-xml-parser'
import {
  coerceArray,
  coerceBoolean,
  coerceNumber,
  coerceSingular,
  foldUri,
  isAnyOf,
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
  resolveOwnPrefix: (uri: string) => string
  addOwnNames: (document: Unreliable, source: string) => Unreliable
}

type NamespaceHooksFactory = (document?: string) => NamespaceHooks

type NamespaceResolverOptions<T extends Record<string, Array<string>>> = {
  namespaceUris: T
  namespacePrefixes: Record<string, string>
  primaryNamespaces?: Array<keyof T>
  stopNodes?: Array<string>
  positionKey?: symbol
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

  // Do not re-create the array if it all elements are present and no parsing is required.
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

  // Pre-allocation in case of Array is more performant than doing the lazy-allocation similar to
  // the one used in trimObject.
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

const decodeWithCdata = (text: string): string => {
  // Per XML spec, CDATA content should be passed through verbatim without entity decoding. Text
  // outside CDATA should have entities decoded normally.

  let currentIndex = text.indexOf(cdataStartTag)

  if (currentIndex === -1) {
    return hasEntities(text) ? decodeHTMLStrict(text) : text
  }

  let result = ''
  let lastIndex = 0

  while (currentIndex !== -1) {
    // Decode entities in text before CDATA.
    const textBefore = text.slice(lastIndex, currentIndex)
    result += hasEntities(textBefore) ? decodeHTMLStrict(textBefore) : textBefore

    // Find end of CDATA section.
    const endIndex = text.indexOf(cdataEndTag, currentIndex + cdataStartTag.length)

    if (endIndex === -1) {
      // Malformed - return original text decoded.
      return hasEntities(text) ? decodeHTMLStrict(text) : text
    }

    // Add CDATA content verbatim (without markers).
    result += text.slice(currentIndex + cdataStartTag.length, endIndex)
    lastIndex = endIndex + cdataEndTag.length
    currentIndex = text.indexOf(cdataStartTag, lastIndex)
  }

  // Decode entities in remaining text after last CDATA.
  const textAfter = text.slice(lastIndex)
  result += hasEntities(textAfter) ? decodeHTMLStrict(textAfter) : textAfter

  return result
}

export const parseString: ParseUtilExact<string> = (value) => {
  if (isString(value)) {
    if (!value) {
      return
    }

    return trimString(decodeWithCdata(stripComments(value)))
  }

  if (isNumber(value)) {
    return value.toString()
  }
}

// Variant of parseString for values that are already final markup: skips XML entity decoding and
// HTML comment stripping. Used where a `&lt;` / `<!--` belongs to the payload rather than encoding
// it: JSON Feed's `content_html`, whose string comes straight out of JSON.parse, and Atom's xhtml
// constructs, whose entities stand for literal characters.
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

export const parseYesNoBoolean: ParseUtilExact<boolean> = (value) => {
  const boolean = parseBoolean(value)

  if (boolean !== undefined) {
    return boolean
  }

  if (!isString(value)) {
    return
  }

  const string = parseString(value)

  if (string) {
    return yesRegex.test(string)
  }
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
    return trimArray(limitArray(array, limit), parse)
  }
}

export const limitArray = <T>(array: Array<T>, limit: number | undefined): Array<T> => {
  if (limit === undefined || limit < 0) {
    return array
  }

  if (limit === 0) {
    return []
  }

  return array.slice(0, limit)
}

export const parseSingular = <T>(value: T | Array<T>): T | undefined => {
  return coerceSingular(value)
}

export const parseSingularOf = <R>(value: Unreliable, parse: ParseUtilExact<R>): R | undefined => {
  if (!Array.isArray(value)) {
    return parse(value)
  }

  for (const item of value) {
    const parsed = parse(item)

    // `<link xmlns="...atom" href="..."/>` holds no RSS link, so it never hides the one after it.
    if (isPresent(parsed) || !item?.['@xmlns']) {
      return parsed
    }
  }
}

export const parseCsvOf = <T>(
  value: Unreliable,
  parse: ParseUtilExact<T>,
): Array<T> | undefined => {
  if (!isNonEmptyStringOrNumber(value)) {
    return
  }

  const items = parseString(value)?.split(',')

  if (items) {
    return trimArray(items, parse)
  }
}

export const generateCsvOf = <T>(
  value: Array<T> | undefined,
  generate?: GenerateUtil<T>,
): string | undefined => {
  if (!Array.isArray(value) || value.length === 0) {
    return
  }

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

export const generateRfc822Date: GenerateUtil<DateLike> = (value) => {
  // This function generates RFC 822 format dates which is also compatible with RFC 2822.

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
  const isValid = isValidDate(date)

  if (isValid) {
    return date.toUTCString()
  }

  if (isStringValue) {
    return value
  }
}

export const generateRfc3339Date: GenerateUtil<DateLike> = (value) => {
  // This function generates RFC 3339 format dates which is also compatible with W3C-DTF. The only
  // difference between ISO 8601 (produced by toISOString) and RFC 3339 is that RFC 3339 allows a
  // space between date and time parts instead of 'T', but the 'T' format is actually valid in RFC
  // 3339 as well, so we can just return the ISO string.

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
  const isValid = isValidDate(date)

  if (isValid) {
    return date.toISOString()
  }

  if (isStringValue) {
    return value
  }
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
const plainNamespaces = ['rss', 'rss2']

const openingTagRegex = /^<(?=([^\s/>]+))(?:[^>"']|"[^"]*"|'[^']*')*>/
const closingTagRegex = /<!--[\s\S]*?(?:-->|$)|<!\[CDATA\[[\s\S]*?(?:\]\]>|$)|<\/([^\s>]+)/g
const lineBreakRegex = /\r\n?/g

// The element as a stop node gives it, with the text up to its own closing tag as the feed spells
// it. Without that tag, as in a feed that is cut off, the parsed text stays.
const toStopNode = (element: Unreliable, raw: string): Unreliable => {
  const [openingTag = '', name = ''] = openingTagRegex.exec(raw) ?? []
  const text = raw.slice(openingTag.length)
  const closingTag = [...text.matchAll(closingTagRegex)].find((tag) => isAnyOf(tag[1], name))

  if (!closingTag) {
    return element
  }

  return { ...element, '#text': text.slice(0, closingTag.index).replace(lineBreakRegex, '\n') }
}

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

// Renames namespace prefixes to their canonical form while the document is being parsed, so stop
// nodes can match `a10:title` as `atom:title`. Renaming after parsing would be too late: stop nodes
// fire during it.
//
// Document order is what makes this work. By the time the parser hands over an element's name, it
// has already read every ancestor's attributes, including their `xmlns:` declarations, which
// attributeValueProcessor records into a map. transformTagName can therefore rename the element
// right away. The one exception is an element that declares its own prefix: its name arrives before
// its attributes, so updateTag renames it once more after they are read.
//
// An element below the root that declares a default namespace, as `<creator xmlns="...dc">`, keeps
// its plain name and gets the prefixed one beside it, and so do its unprefixed children. Feeds put
// such a declaration on plain RSS elements too, so the plain name has to stay readable.
//
// The prefix map is flat and first-wins: real feeds declare prefixes once, on the root, and
// re-binding one deeper in a document has no observed usage.
export const createNamespaceResolver = <T extends Record<string, Array<string>>>(
  options: NamespaceResolverOptions<T>,
): NamespaceHooksFactory => {
  const { namespaceUris, namespacePrefixes, primaryNamespaces, stopNodes, positionKey } = options

  const exactPrefixes: Record<string, string> = Object.create(null)
  const foldedPrefixes: Record<string, string> = Object.create(null)

  for (const [uri, prefix] of Object.entries(namespacePrefixes)) {
    setKey(exactPrefixes, uri.toLowerCase(), prefix)
    setKey(foldedPrefixes, foldUri(uri), prefix)
  }

  const primaryKeys = primaryNamespaces?.flatMap((key) => namespaceUris[key] ?? []) ?? []
  const exactPrimaryUris = new Set(primaryKeys.map((uri) => uri.toLowerCase()))
  const primaryUris = new Set(primaryKeys.map(foldUri))

  // Canonical prefix for the URI, or an empty string when the URI is a primary namespace, whose
  // elements go unprefixed. Undefined means the URI is not recognized. Most declarations spell a
  // listed URI as written, so the exact lookup spares them the fold.
  const resolveUri = (uri: string): string | undefined => {
    const lowercased = uri.trim().toLowerCase()

    if (exactPrimaryUris.has(lowercased)) {
      return ''
    }

    const exact = exactPrefixes[lowercased]

    if (exact !== undefined) {
      return exact
    }

    const folded = foldUri(uri)

    if (primaryUris.has(folded)) {
      return ''
    }

    return foldedPrefixes[folded]
  }

  const namespaceKeys = Object.keys(namespaceUris).map((key) => key.toLowerCase())

  // Canonical prefix for a default namespace declared below the root, or an empty string for a
  // primary or an unknown namespace, and for RSS itself, which no format reads by prefix. Some
  // feeds write a prefix as the URI, as `<thumbnail xmlns="media">`.
  const resolveOwnPrefix = (uri: string): string => {
    const lowercased = uri.trim().toLowerCase()
    const canonical = resolveUri(uri) ?? (namespaceKeys.includes(lowercased) ? lowercased : '')
    const isPlain = plainNamespaces.includes(canonical) || primaryNamespaces?.includes(canonical)

    return isPlain ? '' : canonical
  }

  const addPrefixedNames = (element: Unreliable, inheritedPrefix: string, source: string) => {
    const prefixed: Record<string, Array<Unreliable>> = {}

    for (const name of Object.keys(element)) {
      if (isXmlAttributeKey(name) || name === '#text') {
        continue
      }

      for (const item of coerceArray<Unreliable>(element[name])) {
        const uri = item?.['@xmlns']
        const prefix = isString(uri) ? resolveOwnPrefix(uri) : inheritedPrefix

        if (prefix && !name.includes(':')) {
          const prefixedName = `${prefix}:${name}`

          if (!prefixed[prefixedName]) {
            setKey(prefixed, prefixedName, [])
          }

          // The parser only saw the plain name, which the prefixed stop nodes never match.
          const isStopNode = stopNodes?.includes(`*.${prefixedName}`)
          const position = positionKey && isStopNode && item?.[positionKey]

          prefixed[prefixedName].push(
            position
              ? toStopNode(item, source.slice(position.startIndex, position.endIndex))
              : item,
          )
        }

        if (isPlainObject(item)) {
          addPrefixedNames(item, prefix, source)
        }
      }
    }

    // A copy the feed prefixed itself stays first, so a single value is still read from it.
    for (const name of Object.keys(prefixed)) {
      element[name] = [element[name] ?? [], prefixed[name]].flat()
    }
  }

  // Far above the deepest alternate-prefix declaration observed in real feeds.
  const seedScanLimit = 65536

  // Everything before the root element is a comment, a processing instruction or a doctype, none of
  // which can carry a declaration. A document with no root is not a feed and never reaches the
  // parser; the scan then simply starts at the beginning.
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
    let hasOwnNamespace = false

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

    // The parser matches stop nodes against an element's name before reading its own attributes, so
    // an element that declares its own prefix would miss them. Seeding the map from the raw
    // document first closes that gap. Only prefixed declarations are seeded: a default `xmlns`
    // cannot be scoped without parsing. The scan starts at the root element because junk before it
    // is the one case a later real declaration cannot repair, the root's own name being resolved
    // before its attributes are read.
    if (document) {
      // Only the head of the document is scanned, which keeps the cost flat on multi-megabyte
      // feeds. Alternate prefixes, the reason the seed exists, are declared at the top of real
      // documents; declarations found deeper either already spell the canonical prefix or resolve
      // to no known namespace, so seeding them would change nothing. An alternate past the cap
      // falls back to in-order discovery, the behavior every element had before seeding existed.
      const head = document.length > seedScanLimit ? document.slice(0, seedScanLimit) : document

      // indexOf jumps from one `xmlns:` occurrence to the next, and the sticky regex then reads
      // just the `prefix="uri"` pair at that spot, so no regex ever scans the document itself.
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
        // A default declared below the root scopes to its own subtree, so addOwnNames handles it
        // once the tree is complete.
        if (tagsSeen > 1) {
          hasOwnNamespace = true
        } else if (tagsSeen === 1 && defaultCanonical === undefined) {
          defaultCanonical = resolveUri(value)

          if (defaultCanonical) {
            hasRemapping = true
          }
        }

        return
      }

      if (attrName.startsWith('xmlns:')) {
        const prefix = attrName.slice(6)

        // A seeded entry is a guess read out of the raw text; the parser reporting the declaration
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

      // The reserved xmlns/xml prefixes never appear as element names and are never recorded in the
      // map, so the lookup alone leaves them unchanged.
      const prefix = tagName.slice(0, colonIndex)
      const canonical = prefixMap.get(prefix)

      if (canonical === undefined || canonical === prefix) {
        return tagName
      }

      const local = tagName.slice(colonIndex + 1)

      return canonical ? `${canonical}:${local}` : local
    }

    const addOwnNames = (document: Unreliable, source: string): Unreliable => {
      if (hasOwnNamespace) {
        for (const root of Object.values(document)) {
          if (isPlainObject(root)) {
            addPrefixedNames(root, '', source)
          }
        }
      }

      return document
    }

    return {
      transformTagName,
      transformAttributeName,
      attributeValueProcessor,
      updateTag,
      resolveOwnPrefix,
      addOwnNames,
    }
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
