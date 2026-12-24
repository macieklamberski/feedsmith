import { isNonEmptyString } from 'trousse'
import { namespaceUris } from '../../../common/config.js'
import { hasNamespaceDeclaration } from '../../../common/utils.js'

// The RSS 1.0 and 0.9 namespaces, either of which marks an RDF document as a feed.
const rssNamespaceUris = ['http://purl.org/rss/1.0/', 'http://channel.netscape.com/rdf/simple/0.9/']

const rdfElementRegex = /(?:^|[\s>])<(?:\w+:)?rdf[\s>]/im
const rdfElementsRegex = /(<(?:\w+:)?(channel|item|title|link|description)[\s>])/i

export const detect = (value: unknown): value is string => {
  if (!isNonEmptyString(value)) {
    return false
  }

  const hasRdfElement = rdfElementRegex.test(value)

  if (!hasRdfElement) {
    return false
  }

  const hasRdfNamespace = hasNamespaceDeclaration(value, namespaceUris.rdf)
  const hasRssNamespace = hasNamespaceDeclaration(value, rssNamespaceUris)
  const hasRdfElements = rdfElementsRegex.test(value)

  return hasRdfNamespace || hasRssNamespace || hasRdfElements
}
