import { namespaceStopNodes } from '../../../common/config.js'
import { entryPaths, feedPaths } from '../../../namespaces/atom/common/config.js'

export const stopNodes = [
  ...namespaceStopNodes,
  ...feedPaths.map((path) => `feed.${path}`),
  ...entryPaths.map((path) => `feed.entry.${path}`),
  // The object and target carry the Atom entry's content model, so their text constructs stay raw
  // like the entry's own.
  ...entryPaths.map((path) => `*.activity:object.${path}`),
  ...entryPaths.map((path) => `*.activity:target.${path}`),
]
