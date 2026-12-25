import { namespaceStopNodes } from '../../../common/config.js'
import { entryPaths, feedPaths, textConstructs } from '../../../namespaces/atom/common/config.js'

export const stopNodes = [
  ...namespaceStopNodes,
  ...feedPaths.map((path) => `feed.${path}`),
  ...entryPaths.map((path) => `feed.entry.${path}`),
  // Only the text of the entry itself. The full list slows down parsing of every Atom feed.
  ...textConstructs.map((path) => `feed.item.entry.${path}`),
]
