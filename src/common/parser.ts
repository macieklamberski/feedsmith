import { XMLParser } from 'fast-xml-parser'
import { namespacePrefixes, namespaceUris, parserConfig } from './config.js'
import type { Unreliable } from './types.js'
import { createNamespaceResolver } from './utils.js'

export type FeedParserOptions = {
  primaryNamespaces: Array<keyof typeof namespaceUris>
  stopNodes: Array<string>
}

export type FeedParser = (value: string) => Unreliable

export const createFeedParser = (options: FeedParserOptions): FeedParser => {
  const { primaryNamespaces, stopNodes } = options

  const createNamespaceOptions = createNamespaceResolver({
    namespaceUris,
    namespacePrefixes,
    primaryNamespaces,
    stopNodes,
  })

  // Replaced per document, so the hooks below always read the declarations of the feed being parsed
  // and nothing survives into the next one.
  let namespaceOptions = createNamespaceOptions()

  const parser = new XMLParser({
    ...parserConfig,
    stopNodes,
    // addOwnNames reads the text of an element from the source at these positions.
    captureMetaData: true,
    transformTagName: (name) => namespaceOptions.transformTagName(name),
    transformAttributeName: (name) => namespaceOptions.transformAttributeName(name),
    attributeValueProcessor: (name, value) => namespaceOptions.attributeValueProcessor(name, value),
    updateTag: (name) => namespaceOptions.updateTag(name),
  })

  return (value) => {
    namespaceOptions = createNamespaceOptions(value)

    return namespaceOptions.addOwnNames(parser.parse(value), value)
  }
}
