import { namespaceStopNodes } from '../../../common/config.js'
import { entryPaths, feedPaths } from '../../../namespaces/atom/common/config.js'

// OPDS puts child elements inside a link, which a stop node would flatten to raw text.
const linkPaths = ['link', 'source.link']

const isStopPath = (path: string): boolean => {
  return !linkPaths.includes(path)
}

export const stopNodes = [
  ...namespaceStopNodes,
  ...feedPaths.filter(isStopPath).map((path) => `feed.${path}`),
  ...entryPaths.filter(isStopPath).map((path) => `feed.entry.${path}`),
]
