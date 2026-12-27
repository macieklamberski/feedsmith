import { namespaceStopNodes } from '../../../common/config.js'
import { entryPaths, feedPaths } from '../../../namespaces/atom/common/config.js'

export const stopNodes = [
  ...namespaceStopNodes,
  ...feedPaths.map((path) => `feed.${path}`),
  ...entryPaths.map((path) => `feed.entry.${path}`),
  // The feeds and entries that gd:feedLink and gd:entryLink embed.
  ...feedPaths.map((path) => `*.gd:feedlink.feed.${path}`),
  ...entryPaths.map((path) => `*.gd:feedlink.feed.entry.${path}`),
  ...entryPaths.map((path) => `*.gd:entrylink.entry.${path}`),
]
