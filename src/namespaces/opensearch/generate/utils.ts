import { isPlainObject, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import { generateNumber, generatePlainString, parseArrayItems } from '../../../common/utils.js'
import type { OpenSearchNs } from '../common/types.js'

export const generateQuery: GenerateUtil<OpenSearchNs.Query> = (query) => {
  if (!isPlainObject(query)) {
    return
  }

  const value = {
    '@role': generatePlainString(query.role),
    '@title': generatePlainString(query.title),
    '@totalResults': generateNumber(query.totalResults),
    '@searchTerms': generatePlainString(query.searchTerms),
    '@count': generateNumber(query.count),
    '@startIndex': generateNumber(query.startIndex),
    '@startPage': generateNumber(query.startPage),
    '@language': generatePlainString(query.language),
    '@inputEncoding': generatePlainString(query.inputEncoding),
    '@outputEncoding': generatePlainString(query.outputEncoding),
  }

  return trimObject(value)
}

export const generateLink: GenerateUtil<OpenSearchNs.Link> = (link) => {
  if (!isPlainObject(link)) {
    return
  }

  const value = {
    '@href': generatePlainString(link.href),
    '@rel': generatePlainString(link.rel),
    '@type': generatePlainString(link.type),
    '@hreflang': generatePlainString(link.hreflang),
  }

  return trimObject(value)
}

export const generateFeed: GenerateUtil<OpenSearchNs.Feed> = (feed) => {
  if (!isPlainObject(feed)) {
    return
  }

  const value = {
    'opensearch:totalResults': generateNumber(feed.totalResults),
    'opensearch:startIndex': generateNumber(feed.startIndex),
    'opensearch:itemsPerPage': generateNumber(feed.itemsPerPage),
    'opensearch:link': generateLink(feed.link),
    'opensearch:Query': parseArrayItems(feed.queries, generateQuery),
  }

  return trimObject(value)
}
