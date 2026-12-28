import { namespaceStopNodes } from '../../../common/config.js'

// The pre-parse seed canonicalizes the root's primary prefix before matching, so the root spells as
// `rdf`. A document that never declares the prefix keeps `rdf:rdf` as its key and fails retrieval
// regardless, so only the canonical form is matched.
export const stopNodes = [
  ...namespaceStopNodes,
  'rdf.channel.title',
  'rdf.channel.link',
  'rdf.channel.description',
  'rdf.image.title',
  'rdf.image.link',
  'rdf.image.url',
  'rdf.item.title',
  'rdf.item.link',
  'rdf.item.description',
  'rdf.channel.items.item.title',
  'rdf.channel.items.item.link',
  'rdf.channel.items.item.description',
  'rdf.channel.items.seq.item.title',
  'rdf.channel.items.seq.item.link',
  'rdf.channel.items.seq.item.description',
  'rdf.channel.items.seq.li.item.title',
  'rdf.channel.items.seq.li.item.link',
  'rdf.channel.items.seq.li.item.description',
  'rdf.textinput.title',
  'rdf.textinput.description',
  'rdf.textinput.name',
  'rdf.textinput.link',
]
