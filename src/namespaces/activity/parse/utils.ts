import { isPlainObject, trimObject } from 'trousse'
import type { DateAny, ParseUtilPartial } from '../../../common/types.js'
import { parseArrayOf, parseSingularOf, parseString, retrieveText } from '../../../common/utils.js'
import type { ParseUtilPartial as AtomParseUtilPartial } from '../../../feeds/atom/common/types.js'
import {
  createNamespaceGetter,
  parseEntry as parseAtomEntry,
  parseLink as parseAtomLink,
  parseText as parseAtomText,
} from '../../../feeds/atom/parse/utils.js'
import type { ActivityNs } from '../common/types.js'

export const retrievePerson: AtomParseUtilPartial<ActivityNs.Person<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const get = createNamespaceGetter(value, options?.prefix)
  const person = {
    id: parseSingularOf(get('id'), (value) => parseString(retrieveText(value))),
    summary: parseSingularOf(get('summary'), parseAtomText),
    links: parseArrayOf(get('link'), (value) => parseAtomLink(value, options)),
    objectType: parseSingularOf(value['activity:object-type'], (value) =>
      parseString(retrieveText(value)),
    ),
  }

  return trimObject(person)
}

export const retrieveItem: ParseUtilPartial<ActivityNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    verb: parseSingularOf(value['activity:verb'], (value) => parseString(retrieveText(value))),
    objectType: parseSingularOf(value['activity:object-type'], (value) =>
      parseString(retrieveText(value)),
    ),
  }

  return trimObject(item)
}

export const retrieveEntry: AtomParseUtilPartial<ActivityNs.Entry<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const entry = {
    verb: parseSingularOf(value['activity:verb'], (value) => parseString(retrieveText(value))),
    objectType: parseSingularOf(value['activity:object-type'], (value) =>
      parseString(retrieveText(value)),
    ),
    object: parseSingularOf(value['activity:object'], (value) => parseAtomEntry(value, options)),
    target: parseSingularOf(value['activity:target'], (value) => parseAtomEntry(value, options)),
  }

  return trimObject(entry)
}
