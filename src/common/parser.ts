import { XMLParser } from 'fast-xml-parser'
import { namespacePrefixes, namespaceUris, ownNamespaceStopNodes, parserConfig } from './config.js'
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
  })

  // Replaced per document, so the hooks below always read the declarations of the feed being parsed
  // and nothing survives into the next one.
  let namespaceOptions = createNamespaceOptions()

  const createParser = (stopNodes: Array<string>) => {
    return new XMLParser({
      ...parserConfig,
      stopNodes,
      transformTagName: (name) => namespaceOptions.transformTagName(name),
      transformAttributeName: (name) => namespaceOptions.transformAttributeName(name),
      attributeValueProcessor: (name, value) =>
        namespaceOptions.attributeValueProcessor(name, value),
      updateTag: (name) => namespaceOptions.updateTag(name),
    })
  }

  const parser = createParser([...stopNodes, ...ownNamespaceStopNodes])
  const fallbackParser = createParser(stopNodes)

  const parseWith = (parser: XMLParser, value: string): Unreliable => {
    namespaceOptions = createNamespaceOptions(value)

    return namespaceOptions.addOwnNames(parser.parse(value))
  }

  return (value) => {
    try {
      return parseWith(parser, value)
    } catch {
      // A stop node only closes on a tag in the letter case it opened in, so the parser rejects a
      // feed that has none. Without the extra ones, `<Creator xmlns="...dc">Ada</creator>` parses.
      return parseWith(fallbackParser, value)
    }
  }
}
