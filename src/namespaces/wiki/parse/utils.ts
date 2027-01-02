import { isPlainObject, isString, trimObject } from 'trousse'
import type { ParseUtilPartial } from '../../../common/types.js'
import {
  parseArrayOf,
  parseSingular,
  parseSingularOf,
  parseString,
  retrieveText,
} from '../../../common/utils.js'
import type { WikiNs } from '../common/types.js'

// Text and quoted attribute values match first, so a wiki:host inside them is skipped. One group
// repeated over a whole tag would overflow the regex stack of V8 on a tag of 8 MB.
const hostRegex =
  /^[^<]+|<wiki:host\s*>((?:<!\[CDATA\[)?[^<]*)|>[^<]*|"[^"<]*"|'[^'<]*'|\swiki:host\s*=\s*(["'])(.*?)\2/gi

// The spec writes the InterWiki moniker either as plain text or as an rdf:Description whose
// rdf:value holds the moniker and whose link attribute holds the InterWiki prefix url. RDF feeds
// carry rdf:Description and rdf:value without the prefix.
export const parseInterwiki: ParseUtilPartial<WikiNs.Interwiki> = (value) => {
  const description = isPlainObject(value)
    ? (parseSingular(value['rdf:description']) ?? parseSingular(value.description))
    : undefined

  if (!isPlainObject(description)) {
    return trimObject({ value: parseString(retrieveText(value)) })
  }

  const interwiki = {
    value:
      parseSingularOf(description['rdf:value'], (value) => parseString(retrieveText(value))) ??
      parseSingularOf(description.value, (value) => parseString(retrieveText(value))),
    link: parseString(description['@link']) ?? parseString(description['@rss:link']),
  }

  return trimObject(interwiki)
}

// The spec places wiki:host inside dc:contributor, as an element or as an attribute of its
// rdf:Description. That element is a Dublin Core stop node, so it arrives as raw markup.
export const parseHost: ParseUtilPartial<string> = (value) => {
  const text = retrieveText(value)

  if (!isString(text)) {
    return
  }

  for (const match of text.matchAll(hostRegex)) {
    const host = parseString(match[1] ?? match[3])

    if (host) {
      return host
    }
  }
}

export const retrieveHost: ParseUtilPartial<string> = (value) => {
  return parseArrayOf(value, parseHost)?.[0]
}

export const retrieveFeed: ParseUtilPartial<WikiNs.Feed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    interwiki: parseSingularOf(value['wiki:interwiki'], parseInterwiki),
  }

  return trimObject(feed)
}

export const retrieveItem: ParseUtilPartial<WikiNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    host: retrieveHost(value['dc:contributor']),
    version: parseSingularOf(value['wiki:version'], (value) => parseString(retrieveText(value))),
    status: parseSingularOf(value['wiki:status'], (value) => parseString(retrieveText(value))),
    importance: parseSingularOf(value['wiki:importance'], (value) =>
      parseString(retrieveText(value)),
    ),
    diff: parseSingularOf(value['wiki:diff'], (value) => parseString(retrieveText(value))),
    history: parseSingularOf(value['wiki:history'], (value) => parseString(retrieveText(value))),
  }

  return trimObject(item)
}
