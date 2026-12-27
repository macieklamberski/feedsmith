import { namespaceStopNodes } from '../../../common/config.js'
import { stopNodes as ccStopNodes } from '../../../namespaces/cc/common/config.js'

const ccParentPaths = ['rdf.channel', 'rdf.channel.*', 'rdf.image', 'rdf.item']

// The pre-parse seed canonicalizes the root's primary prefix before matching, so the root spells as
// `rdf`. A document that never declares the prefix keeps `rdf:rdf` as its key and fails retrieval
// regardless, so only the canonical form is matched.
export const stopNodes = [
  ...namespaceStopNodes.filter((stopNode) => !ccStopNodes.includes(stopNode)),
  // Tag names are lowercased, so `*.cc:license` would stop at the root cc:License and keep its
  // children as raw text. A stop node also throws when unclosed, as cc:requires is in the module's
  // own example, so no child of the root cc:License is one.
  ...ccStopNodes.flatMap((stopNode) => {
    return ccParentPaths.map((path) => stopNode.replace('*', path))
  }),
  'rdf.channel.title',
  'rdf.channel.link',
  'rdf.channel.description',
  'rdf.image.title',
  'rdf.image.link',
  'rdf.image.url',
  'rdf.item.title',
  'rdf.item.link',
  'rdf.item.description',
  'rdf.textinput.title',
  'rdf.textinput.description',
  'rdf.textinput.name',
  'rdf.textinput.link',
]
