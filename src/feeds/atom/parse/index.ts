import { XMLParser } from 'fast-xml-parser'
import { namespacePrefixes, namespaceUris, parserConfig } from '../../../common/config.js'
import { DetectError, MalformedError, ParseError } from '../../../common/errors.js'
import type { ParseMainOptions, Unreliable } from '../../../common/types.js'
import { createNamespaceResolver, parseFromRootOnError } from '../../../common/utils.js'
import locales from '../../../locales.json' with { type: 'json' }
import type { AtomFeed } from '../common/types.js'
import { detect as detectAtomFeed } from '../detect/index.js'
import { stopNodes } from './config.js'
import { retrieveFeed } from './utils.js'

const createNamespaceOptions = createNamespaceResolver({
  namespaceUris,
  namespacePrefixes,
  primaryNamespaces: ['atom'],
})

// Replaced per document, so the hooks below always read the declarations of the feed being parsed
// and nothing survives into the next one.
let namespaceOptions = createNamespaceOptions()

const parser = new XMLParser({
  ...parserConfig,
  stopNodes,
  transformTagName: (name) => namespaceOptions.transformTagName(name),
  transformAttributeName: (name) => namespaceOptions.transformAttributeName(name),
  attributeValueProcessor: (name, value) => namespaceOptions.attributeValueProcessor(name, value),
  updateTag: (name) => namespaceOptions.updateTag(name),
})

const parseContent = <TDate>(
  value: string,
  options?: ParseMainOptions<TDate>,
): AtomFeed.Feed<TDate> => {
  let normalized: Unreliable

  try {
    namespaceOptions = createNamespaceOptions(value)
    normalized = parser.parse(value)
  } catch (error) {
    throw new MalformedError(locales.errors.invalidFeedFormat, { cause: error })
  }

  const parsed = retrieveFeed(normalized, options)

  if (!parsed) {
    throw new ParseError(locales.errors.invalidFeedFormat)
  }

  return parsed as AtomFeed.Feed<TDate>
}

export const parse = <TDate = string>(
  value: unknown,
  options?: ParseMainOptions<TDate>,
): AtomFeed.Feed<TDate> => {
  if (!detectAtomFeed(value)) {
    throw new DetectError(locales.errors.invalidFeedFormat)
  }

  return parseFromRootOnError(value, (document) => parseContent(document, options))
}
