import type { DeepOmit } from 'trousse'
import type { AtomFeed } from '../../../feeds/atom/common/types.js'

// Namespace properties to exclude when Atom is used as a namespace, not as a feed format. They come
// from every level: the feed, the entry, a person's arxiv and a link's thr.
type NsKeys =
  | 'admin'
  | 'app'
  | 'arxiv'
  | 'cc'
  | 'creativeCommons'
  | 'dc'
  | 'dcterms'
  | 'geo'
  | 'georss'
  | 'googleplay'
  | 'itunes'
  | 'media'
  | 'opensearch'
  | 'pingback'
  | 'psc'
  | 'slash'
  | 'sy'
  | 'thr'
  | 'trackback'
  | 'wfw'
  | 'yt'

// #region reference
export namespace AtomNs {
  export type Entry<TDate> = DeepOmit<AtomFeed.Entry<TDate>, NsKeys>

  export type Feed<TDate> = DeepOmit<AtomFeed.Feed<TDate>, NsKeys>
}
// #endregion reference
