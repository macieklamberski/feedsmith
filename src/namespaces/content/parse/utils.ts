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
import { retrieveAbout } from '../../rdf/parse/utils.js'
import type { ContentNs } from '../common/types.js'

// RDF feeds read rdf as the primary namespace, so its names arrive unprefixed there.
export const parseContentItem: ParseUtilPartial<ContentNs.ContentItem> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const contentItem = {
    about: retrieveAbout(value)?.about,
    format: parseSingularOf(value['content:format'], (value) => {
      return retrieveRdfResourceOrText(value, parseString)
    }),
    encoding: parseSingularOf(value['content:encoding'], (value) => {
      return retrieveRdfResourceOrText(value, parseString)
    }),
    value: parseSingularOf(value.value ?? value['rdf:value'], (value) => {
      return parseString(retrieveText(value))
    }),
  }

  return trimObject(contentItem)
}

export const parseItems: ParseUtilPartial<Array<ContentNs.ContentItem>> = (value) => {
  const bag = parseSingular(value?.bag ?? value?.['rdf:bag'])
  const items = parseArrayOf(bag?.li ?? bag?.['rdf:li'], (value) => {
    return parseSingularOf(value?.['content:item'], parseContentItem)
  })

  return items ?? parseArrayOf(value?.['content:item'], parseContentItem)
}

export const retrieveFeed: ParseUtilPartial<ContentNs.Feed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    items: parseArrayOf(value['content:items'], parseItems)?.flat(),
  }

  return trimObject(feed)
}

export const retrieveItem: ParseUtilPartial<ContentNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const contentItem = parseContentItem(value)
  const item = {
    encoded: parseSingularOf(value['content:encoded'], (value) => parseString(retrieveText(value))),
    format: contentItem?.format,
    encoding: contentItem?.encoding,
    items: retrieveFeed(value)?.items ?? parseArrayOf(value['content:item'], parseContentItem),
  }

  return trimObject(item)
}
