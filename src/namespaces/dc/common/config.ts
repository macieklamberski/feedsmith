export const uris = [
  'http://purl.org/dc/elements/1.1/', // Official URI
  'http://dublincore.org/documents/dcmi-namespace/',
  'http://purl.org/dc/elements/1.0/',
]

export const stopNodes = [
  '*.dc:title',
  '*.dc:creator',
  '*.dc:subject',
  '*.dc:description',
  '*.dc:publisher',
  '*.dc:contributor',
  '*.dc:date',
  '*.dc:type',
  '*.dc:format',
  '*.dc:identifier',
  '*.dc:source',
  '*.dc:language',
  '*.dc:relation',
  '*.dc:coverage',
  '*.dc:rights',
  // An element that declares its own namespace is matched by its plain name.
  '..creator[xmlns]',
  '..date[xmlns]',
]
