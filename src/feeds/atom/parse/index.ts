import { type X2jOptions, XMLParser } from 'fast-xml-parser'
import { isPlainObject, isString } from 'trousse'
import { namespacePrefixes, namespaceUris, parserConfig } from '../../../common/config.js'
import { DetectError, MalformedError, ParseError } from '../../../common/errors.js'
import type { ParseMainOptions, Unreliable } from '../../../common/types.js'
import {
  createNamespaceResolver,
  parseArrayOf,
  parseSingular,
  retrieveText,
} from '../../../common/utils.js'
import locales from '../../../locales.json' with { type: 'json' }
import { stopNodes as opdsStopNodes } from '../../../namespaces/opds/common/config.js'
import type { AtomFeed } from '../common/types.js'
import { detect as detectAtomFeed } from '../detect/index.js'
import { stopNodes } from './config.js'
import { hasNestedEntry, retrieveFeed } from './utils.js'

const createNamespaceOptions = createNamespaceResolver({
  namespaceUris,
  namespacePrefixes,
  primaryNamespaces: ['atom'],
})

// Replaced per document, so the hooks below always read the declarations of the feed being parsed
// and nothing survives into the next one.
let namespaceOptions = createNamespaceOptions()

const parserOptions: X2jOptions = {
  ...parserConfig,
  transformTagName: (name) => namespaceOptions.transformTagName(name),
  transformAttributeName: (name) => namespaceOptions.transformAttributeName(name),
  attributeValueProcessor: (name, value) => namespaceOptions.attributeValueProcessor(name, value),
  updateTag: (name) => namespaceOptions.updateTag(name),
}

const parser = new XMLParser({ ...parserOptions, stopNodes })
const linkParser = new XMLParser({ ...parserOptions, stopNodes: opdsStopNodes })

// A link is a stop node, so the elements OPDS puts inside it arrive as raw text. They are parsed
// apart from the feed, where an unclosed tag in a link cannot swallow what follows it.
const expandLink = (link: Unreliable): Unreliable => {
  const text = retrieveText(link)

  if (!isString(text) || !text.includes('<')) {
    return link
  }

  const attributes = isPlainObject(link) ? link : { '#text': link }

  try {
    const { link: children } = linkParser.parse(`<link>${text}</link>`)

    return isPlainObject(children) ? { ...children, ...attributes } : link
  } catch {
    return link
  }
}

const expandLinks = (value: Unreliable): void => {
  if (isPlainObject(value) && value.link) {
    value.link = parseArrayOf(value.link, expandLink)
  }
}

const expandFeedLinks = (normalized: Unreliable): void => {
  const feed = parseSingular(normalized?.feed)

  expandLinks(feed)

  for (const entry of parseArrayOf(feed?.entry, (entry) => entry) ?? []) {
    expandLinks(entry)
    expandLinks(parseSingular(entry?.source))
  }
}

export const parse = <TDate = string>(
  value: unknown,
  options?: ParseMainOptions<TDate>,
): AtomFeed.Feed<TDate> => {
  if (!detectAtomFeed(value)) {
    throw new DetectError(locales.errors.invalidFeedFormat)
  }

  let normalized: Unreliable

  try {
    namespaceOptions = createNamespaceOptions(value)
    normalized = parser.parse(value)
    expandFeedLinks(normalized)
  } catch (error) {
    throw new MalformedError(locales.errors.invalidFeedFormat, { cause: error })
  }

  if (hasNestedEntry(normalized)) {
    throw new MalformedError(locales.errors.invalidFeedFormat)
  }

  const parsed = retrieveFeed(normalized, options)

  if (!parsed) {
    throw new ParseError(locales.errors.invalidFeedFormat)
  }

  return parsed as AtomFeed.Feed<TDate>
}
