import { entryPaths } from '../../atom/common/config.js'

export const uris = [
  'http://purl.org/atompub/tombstones/1.0', // Official URI
]

export const stopNodes = [
  '*.at:deleted-entry.at:by.name',
  '*.at:deleted-entry.at:by.uri',
  '*.at:deleted-entry.at:by.url', // Atom 0.3
  '*.at:deleted-entry.at:by.email',
  '*.at:deleted-entry.at:by.atom:name',
  '*.at:deleted-entry.at:by.atom:uri',
  '*.at:deleted-entry.at:by.atom:url', // Atom 0.3
  '*.at:deleted-entry.at:by.atom:email',
  '*.at:comment',
  '*.at:deleted-entry.id',
  '*.at:deleted-entry.atom:id',
  '*.at:deleted-entry.link',
  ...entryPaths
    .filter((path) => path.startsWith('source.'))
    .map((path) => `*.at:deleted-entry.${path}`),
]
