import { isPlainObject, trimObject } from 'trousse'
import type { ParseUtilPartial } from '../../../common/types.js'
import {
  parseArrayOf,
  parseSingular,
  parseSingularOf,
  parseString,
  retrieveRdfResourceOrText,
  retrieveText,
} from '../../../common/utils.js'
import type { ContentNs } from '../common/types.js'

// RDF feeds read rdf as the primary namespace, so its elements and attributes arrive unprefixed.
export const parseContentItem: ParseUtilPartial<ContentNs.ContentItem> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const contentItem = {
    about: parseString(value['@about']),
    format: parseSingularOf(value['content:format'], (value) => {
      return retrieveRdfResourceOrText(value, parseString)
    }),
    encoding: parseSingularOf(value['content:encoding'], (value) => {
      return retrieveRdfResourceOrText(value, parseString)
    }),
    value: parseSingularOf(value.value, (value) => parseString(retrieveText(value))),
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
