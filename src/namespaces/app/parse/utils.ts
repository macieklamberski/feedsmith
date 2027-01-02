import { isNonEmptyString, isPlainObject, isString, trimObject } from 'trousse'
import type { DateAny, ParseMainOptions, ParseUtilPartial } from '../../../common/types.js'
import {
  parseArrayOf,
  parseDate,
  parseSingularOf,
  parseString,
  parseYesNoBoolean,
  retrieveText,
} from '../../../common/utils.js'
import type { ParseMainOptions as AtomParseMainOptions } from '../../../feeds/atom/common/types.js'
import { createNamespaceGetter, parseCategory, parseText } from '../../../feeds/atom/parse/utils.js'
import type { AppNs } from '../common/types.js'

export const parseControl: ParseUtilPartial<AppNs.Control> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const control = {
    draft: parseSingularOf(value['app:draft'], (value) => parseYesNoBoolean(retrieveText(value))),
  }

  return trimObject(control)
}

export const parseCategories: ParseUtilPartial<AppNs.Categories, AtomParseMainOptions<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const get = createNamespaceGetter(value, options?.prefix)
  const categories = {
    href: parseString(value['@href']),
    fixed: parseYesNoBoolean(value['@fixed']),
    scheme: parseString(value['@scheme']),
    categories: parseArrayOf(get('category'), (value) => parseCategory(value, options)),
  }

  return trimObject(categories)
}

export const parseCollection: ParseUtilPartial<AppNs.Collection, AtomParseMainOptions<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const get = createNamespaceGetter(value, options?.prefix)
  const collection = {
    href: parseString(value['@href']),
    title: parseSingularOf(get('title'), (value) => parseText(value, options)),
    accepts: parseArrayOf(value['app:accept'], (value) => {
      // An element with attributes and no text arrives as an object with no `#text`.
      const text = isPlainObject(value) ? (value['#text'] ?? '') : value

      // RFC 5023 §8.3.4: an empty app:accept means the collection accepts no new entries.
      if (isString(text) && !isNonEmptyString(text)) {
        return ''
      }

      return parseString(text)
    }),
    categories: parseArrayOf(value['app:categories'], (value) => parseCategories(value, options)),
  }

  return trimObject(collection)
}

export const retrieveEntry: ParseUtilPartial<AppNs.Entry<DateAny>, ParseMainOptions<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const entry = {
    edited: parseSingularOf(value['app:edited'], (value) =>
      parseDate(retrieveText(value), options?.parseDateFn),
    ),
    control: parseSingularOf(value['app:control'], parseControl),
  }

  return trimObject(entry)
}

export const retrieveFeed: ParseUtilPartial<AppNs.Feed, AtomParseMainOptions<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    collections: parseArrayOf(value['app:collection'], (value) => parseCollection(value, options)),
  }

  return trimObject(feed)
}
