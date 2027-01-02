import { namespaceStopNodes } from '../../../common/config.js'
import { entryPaths, feedPaths } from '../../../namespaces/atom/common/config.js'

// Activity Streams describes the actor with these children of atom:author.
const authorPaths = ['id', 'summary', 'link'].map((path) => `author.${path}`)

export const stopNodes = [
  ...namespaceStopNodes,
  ...feedPaths.map((path) => `feed.${path}`),
  ...entryPaths.map((path) => `feed.entry.${path}`),
  ...authorPaths.map((path) => `*.${path}`),
  // The object and target carry the Atom entry's content model, so their text constructs stay raw
  // like the entry's own.
  ...entryPaths.map((path) => `*.activity:object.${path}`),
  ...entryPaths.map((path) => `*.activity:target.${path}`),
]
