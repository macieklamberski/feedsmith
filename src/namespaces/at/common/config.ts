import { entryPaths } from '../../atom/common/config.js'

export const uris = [
  'http://purl.org/atompub/tombstones/1.0', // Official URI
]

export const stopNodes = [
  '*.at:deleted-entry.at:by.name',
  '*.at:deleted-entry.at:by.uri',
  '*.at:deleted-entry.at:by.url', // Atom 0.3
  '*.at:deleted-entry.at:by.email',
  '*.at:comment',
  '*.at:deleted-entry.id',
  '*.at:deleted-entry.atom:id',
  ...entryPaths
    .filter((path) => path.startsWith('source.'))
    .map((path) => `*.at:deleted-entry.${path}`),
]
