import { isPlainObject, trimObject } from 'trousse'
import type { DateAny } from '../../../common/types.js'
import {
  parseArrayOf,
  parseDate,
  parseSingularOf,
  parseString,
  retrieveText,
} from '../../../common/utils.js'
import type { ParseUtilPartial } from '../../../feeds/atom/common/types.js'
import {
  createNamespaceGetter,
  parseLink,
  parsePerson,
  parseSource,
  parseText,
} from '../../../feeds/atom/parse/utils.js'
import type { AtNs } from '../common/types.js'

export const parseDeletedEntry: ParseUtilPartial<AtNs.DeletedEntry<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const get = createNamespaceGetter(value, options?.prefix)
  const deletedEntry = {
    // Early drafts name the deleted entry in an atom:id child.
    ref:
      parseString(value['@ref']) ??
      parseSingularOf(get('id'), (value) => parseString(retrieveText(value))),
    when: parseDate(value['@when'], options?.parseDateFn),
    by: parseSingularOf(value['at:by'], (value) => parsePerson(value, options)),
    comment: parseSingularOf(value['at:comment'], parseText),
    links: parseArrayOf(get('link'), (value) => parseLink(value, options)),
    source: parseSingularOf(get('source'), (value) => parseSource(value, options)),
  }

  return trimObject(deletedEntry)
}

export const retrieveFeed: ParseUtilPartial<AtNs.Feed<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    deletedEntries: parseArrayOf(value['at:deleted-entry'], (value) => {
      return parseDeletedEntry(value, options)
    }),
  }

  return trimObject(feed)
}
