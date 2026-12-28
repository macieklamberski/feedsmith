import { namespaceStopNodes } from '../../../common/config.js'

// These elements can appear both beside <channel> and inside it, so stop nodes are generated for
// both paths.
const sharedStopNodes = [
  'image.title',
  'image.link',
  'image.url',
  'textinput.title',
  'textinput.description',
  'textinput.name',
  'textinput.link',
]

// The pre-parse seed canonicalizes the root's primary prefix before matching, so the root spells as
// `rdf`. A document that never declares the prefix keeps `rdf:rdf` as its key and fails retrieval
// regardless, so only the canonical form is matched.
export const stopNodes = [
  ...namespaceStopNodes,
  'rdf.channel.title',
  'rdf.channel.link',
  'rdf.channel.description',
  'rdf.item.title',
  'rdf.item.link',
  'rdf.item.description',
  ...sharedStopNodes.map((node) => `rdf.channel.${node}`),
  ...sharedStopNodes.map((node) => `rdf.${node}`),
]
