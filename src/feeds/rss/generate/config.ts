import { XMLBuilder } from 'fast-xml-parser'
import { builderConfig } from '../../../common/config.js'
import { textConstructs } from '../../../namespaces/atom/common/config.js'

export const builder = new XMLBuilder({
  ...builderConfig,
  // An `atom:` text construct with `type="xhtml"` holds its value as raw markup, so the builder must
  // not entity-encode it.
  stopNodes: textConstructs.map((element) => `..atom:${element}[type=xhtml]`),
})
