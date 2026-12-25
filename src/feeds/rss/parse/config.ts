import { namespaceStopNodes } from '../../../common/config.js'

// Elements around the items of a channel, as paths below the channel. Any other element stays out,
// since it can hold items that are no posts: myvideo.ge puts `playlists` beside `videos`.
export const itemWrapperPaths = [
  ['div'], // PHPKB
  ['div', 'div'], // PHPKB
  ['items'],
]

// Only the text of the item itself. The full list slows down parsing of every feed.
const wrappedItemStopNodes = ['item.title', 'item.description']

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
  'item.title',
  'item.link',
  'item.description',
  // INFO: Added support for nested *.name under author to support cases as described here:
  // https://github.com/macieklamberski/feedsmith/issues/22.
  'item.author.name',
  'item.category',
  'item.comments',
  'item.enclosure',
  'item.guid',
  'item.pubdate',
  'item.source',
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
  ...itemWrapperPaths.flatMap((path) => {
    return wrappedItemStopNodes.map((node) => `rss.channel.${path.join('.')}.${node}`)
  }),
]
