import { isAnyOf, isPlainObject, trimObject } from 'trousse'
import type { ParseUtilPartial, Unreliable } from '../../../common/types.js'
import {
  parseArrayOf,
  parseSingular,
  parseSingularOf,
  parseString,
  parseVerbatimString,
  retrieveRdfResourceOrText,
  retrieveText,
} from '../../../common/utils.js'
import { escapeCdataSections } from '../../../feeds/atom/parse/utils.js'
import type { ContentNs } from '../common/types.js'

const wellFormedEncoding = 'http://www.w3.org/TR/REC-xml#dt-wellformed'

// Unencoded XML is markup as it stands, so an escaped `&lt;` in it is the character, not a tag.
const parseValue = (value: Unreliable, encoding: string | undefined): string | undefined => {
  const text = retrieveText(value)
  const isLiteral = isAnyOf(parseString(value?.['@parsetype']), 'Literal')

  if (isLiteral || encoding === wellFormedEncoding) {
    return parseVerbatimString(escapeCdataSections(text))
  }

  return parseString(text)
}

// RDF feeds read rdf as the primary namespace, so its elements and attributes arrive unprefixed.
export const parseContentItem: ParseUtilPartial<ContentNs.ContentItem> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const encoding = parseSingularOf(value['content:encoding'], (value) => {
    return retrieveRdfResourceOrText(value, parseString)
  })
  const contentItem = {
    about: parseString(value['@about']),
    format: parseSingularOf(value['content:format'], (value) => {
      return retrieveRdfResourceOrText(value, parseString)
    }),
    encoding,
    value: parseSingularOf(value.value, (value) => parseValue(value, encoding)),
  }

  return trimObject(contentItem)
}

export const parseItems: ParseUtilPartial<Array<ContentNs.ContentItem>> = (value) => {
  const bag = parseSingular(value?.bag)

  return parseArrayOf(bag?.li, (value) => {
    return parseSingularOf(value?.['content:item'], parseContentItem)
  })
}

export const retrieveItem: ParseUtilPartial<ContentNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    encoded: parseSingularOf(value['content:encoded'], (value) => parseString(retrieveText(value))),
  }

  return trimObject(item)
}

export const retrieveRdfFeed: ParseUtilPartial<ContentNs.RdfFeed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    items: parseSingularOf(value['content:items'], parseItems),
  }

  return trimObject(feed)
}

export const retrieveRdfItem: ParseUtilPartial<ContentNs.RdfItem> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    ...retrieveItem(value),
    ...retrieveRdfFeed(value),
  }

  return trimObject(item)
}
