import type { DeepOmit } from 'trousse'
import type { AtomFeed } from '../../../feeds/atom/common/types.js'

// Namespace properties to exclude when Atom is used as a namespace (not as a feed format). This
// includes keys from all levels: Entry/Feed, Person (arxiv), etc.
type NsKeys =
  | 'activity'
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
  | 'prism'
  | 'psc'
  | 'slash'
  | 'sy'
  | 'trackback'
  | 'wfw'
  | 'yt'

// As a namespace, Atom carries no `feedburner`, `thr` only on links and `xml` only on text and
// content. NsKeys drops a key at every level, so these are dropped from the top level here.
type NsEntryKeys = 'feedburner' | 'thr' | 'xml'
type NsFeedKeys = 'feedburner' | 'xml'

// #region reference
export namespace AtomNs {
  export type Entry<TDate> = DeepOmit<Omit<AtomFeed.Entry<TDate>, NsEntryKeys>, NsKeys>

  export type Feed<TDate> = DeepOmit<Omit<AtomFeed.Feed<TDate>, NsFeedKeys | 'entries'>, NsKeys> & {
    entries?: Array<Entry<TDate>>
  }
}
// #endregion reference
