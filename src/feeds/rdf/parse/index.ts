import { type X2jOptions, XMLParser } from 'fast-xml-parser'
import { isPlainObject } from 'trousse'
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
import type { RdfFeed } from '../common/types.js'
import { detect as detectRdfFeed } from '../detect/index.js'
import { stopNodes } from './config.js'
import { retrieveFeed } from './utils.js'

const createNamespaceOptions = createNamespaceResolver({
  namespaceUris,
  namespacePrefixes,
  primaryNamespaces: ['rdf', 'rss'],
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
const licenseParser = new XMLParser(parserOptions)

// Tag names are lowercased, so the `*.cc:license` stop node leaves the root cc:License as raw text.
// Its children are parsed apart from the feed, since the module's own example leaves cc:requires
// unclosed, which would otherwise swallow the items after it.
const parseLicenseChildren = (license: Unreliable): Unreliable => {
  const attributes = isPlainObject(license) ? license : {}

  try {
    return { ...attributes, ...licenseParser.parse(retrieveText(license)) }
  } catch {
    return attributes
  }
}

const expandLicenses = (normalized: Unreliable): void => {
  const rdf = parseSingular(normalized?.rdf)

  if (isPlainObject(rdf) && rdf['cc:license']) {
    rdf['cc:license'] = parseArrayOf(rdf['cc:license'], parseLicenseChildren)
  }
}

export const parse = <TDate = string>(
  value: unknown,
  options?: ParseMainOptions<TDate>,
): RdfFeed.Feed<TDate> => {
  if (!detectRdfFeed(value)) {
    throw new DetectError(locales.errors.invalidFeedFormat)
  }

  let normalized: Unreliable

  try {
    namespaceOptions = createNamespaceOptions(value)
    normalized = parser.parse(value)
    expandLicenses(normalized)
  } catch (error) {
    throw new MalformedError(locales.errors.invalidFeedFormat, { cause: error })
  }

  const parsed = retrieveFeed(normalized, options)

  if (!parsed) {
    throw new ParseError(locales.errors.invalidFeedFormat)
  }

  return parsed as RdfFeed.Feed<TDate>
}
