import { XMLParser } from 'fast-xml-parser'
import { parserConfig } from '../../common/config.js'

export const stopNodes = [
  'opml.head.title',
  'opml.head.datecreated',
  'opml.head.datemodified',
  'opml.head.ownername',
  'opml.head.owneremail',
  'opml.head.ownerid',
  'opml.head.docs',
  'opml.head.expansionstate',
  'opml.head.vertscrollstate',
  'opml.head.windowtop',
  'opml.head.windowleft',
  'opml.head.windowbottom',
  'opml.head.windowright',
  // No outline entry: outlines nest, and a stop node would keep their children as raw text.
]

export const parser = new XMLParser({
  ...parserConfig,
  stopNodes,
})
