export const uris = [
  'http://purl.org/rss/1.0/modules/content/', // Official URI
]

export const stopNodes = [
  '*.content:encoded',
  '*.content:item.rdf:value',
  // RDF feeds read the rdf prefix as the primary namespace, so rdf:value arrives as value there.
  '*.content:item.value',
]
