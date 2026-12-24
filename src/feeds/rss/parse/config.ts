import { namespaceStopNodes } from '../../../common/config.js'

// A podcast:liveItem takes the same children as an item.
const itemStopNodes = [
  'title',
  'link',
  'description',
  // INFO: Added support for nested *.name under author to support cases as described here:
  // https://github.com/macieklamberski/feedsmith/issues/22.
  'author.name',
  'category',
  'comments',
  'enclosure',
  'guid',
  'pubdate',
  'source',
]

// These elements can appear both inside <channel> and as direct children of <rss> in malformed
// feeds, so stop nodes are generated for both paths.
const sharedStopNodes = [
  'image.description',
  'image.height',
  'image.link',
  'image.title',
  'image.url',
  'image.width',
  'textinput.title',
  'textinput.description',
  'textinput.name',
  'textinput.link',
  ...itemStopNodes.map((node) => `item.${node}`),
]

export const stopNodes = [
  ...namespaceStopNodes,
  'rss.channel.title',
  'rss.channel.link',
  'rss.channel.description',
  'rss.channel.language',
  'rss.channel.copyright',
  'rss.channel.managingeditor',
  'rss.channel.webmaster',
  'rss.channel.pubdate',
  'rss.channel.lastbuilddate',
  'rss.channel.category',
  'rss.channel.generator',
  'rss.channel.docs',
  'rss.channel.cloud',
  'rss.channel.ttl',
  'rss.channel.rating',
  'rss.channel.skiphours.hour',
  'rss.channel.skipdays.day',
  ...sharedStopNodes.map((node) => `rss.channel.${node}`),
  ...sharedStopNodes.map((node) => `rss.${node}`),
  ...itemStopNodes.map((node) => `rss.channel.podcast:liveitem.${node}`),
]
