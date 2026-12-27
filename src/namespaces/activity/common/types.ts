import type { AtomFeed } from '../../../feeds/atom/common/types.js'

// #region reference
export namespace ActivityNs {
  export type Person<TDate, TStrict extends boolean = false> = {
    id?: string
    summary?: AtomFeed.Text
    links?: Array<AtomFeed.Link<TDate, TStrict>>
    objectType?: string
  }

  export type Item = {
    verb?: string
    objectType?: string
  }

  export type Entry<TDate> = {
    verb?: string
    objectType?: string
    object?: AtomFeed.Entry<TDate>
    target?: AtomFeed.Entry<TDate>
  }
}
// #endregion reference
