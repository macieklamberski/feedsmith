import { XMLParser } from 'fast-xml-parser'
import { namespacePrefixes, namespaceUris, parserConfig } from './config.js'
import type { Unreliable } from './types.js'
import { createNamespaceResolver } from './utils.js'

const tagRegex = /<[a-z_]/i
const defaultNamespaceRegex = /xmlns\s*=\s*(?:"([^"<]*)"|'([^'<]*)')/gi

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
    positionKey: XMLParser.getMetaDataSymbol() as symbol,
  })

  // Replaced per document, so the hooks below always read the declarations of the feed being parsed
  // and nothing survives into the next one.
  let namespaceOptions = createNamespaceOptions()

  const createParser = (captureMetaData: boolean) => {
    return new XMLParser({
      ...parserConfig,
      stopNodes,
      captureMetaData,
      transformTagName: (name) => namespaceOptions.transformTagName(name),
      transformAttributeName: (name) => namespaceOptions.transformAttributeName(name),
      attributeValueProcessor: (name, value) =>
        namespaceOptions.attributeValueProcessor(name, value),
      updateTag: (name) => namespaceOptions.updateTag(name),
    })
  }

  // Recording the position of every element is slow in a feed with CRLF line breaks, and only
  // addOwnNames reads it.
  const parser = createParser(false)
  const positionParser = createParser(true)

  return (value) => {
    namespaceOptions = createNamespaceOptions(value)

    const rootEnd = value.indexOf('>', value.search(tagRegex))
    const declarations = value.slice(rootEnd).matchAll(defaultNamespaceRegex)
    const uris = new Set([...declarations].map((match) => match[1] ?? match[2]))
    const hasOwnNamespace = [...uris].some(namespaceOptions.resolveOwnPrefix)
    const document = (hasOwnNamespace ? positionParser : parser).parse(value)

    return namespaceOptions.addOwnNames(document, value)
  }
}
