import type { AtomFeed } from './feeds/atom/common/types.js'
import type { JsonFeed } from './feeds/json/common/types.js'
import type { RdfFeed } from './feeds/rdf/common/types.js'
import type { RssFeed } from './feeds/rss/common/types.js'

/** @deprecated Use `RssFeed` instead. Removed in 4.0.0. */
export namespace Rss {
  export type Person = RssFeed.Person
  export type Category<TStrict extends boolean = false> = RssFeed.Category<TStrict>
  export type Cloud<TStrict extends boolean = false> = RssFeed.Cloud<TStrict>
  export type Image<TDate, TStrict extends boolean = false> = RssFeed.Image<TDate, TStrict>
  export type TextInput<TDate, TStrict extends boolean = false> = RssFeed.TextInput<TDate, TStrict>
  export type Enclosure<TStrict extends boolean = false> = RssFeed.Enclosure<TStrict>
  export type SkipHours = RssFeed.SkipHours
  export type SkipDays = RssFeed.SkipDays
  export type Guid<TStrict extends boolean = false> = RssFeed.Guid<TStrict>
  export type Source<TStrict extends boolean = false> = RssFeed.Source<TStrict>
  export type Item<TDate, TStrict extends boolean = false> = RssFeed.Item<TDate, TStrict>
  export type Feed<TDate, TStrict extends boolean = false> = RssFeed.Feed<TDate, TStrict>
}

/** @deprecated Use `AtomFeed` instead. Removed in 4.0.0. */
export namespace Atom {
  export type Text = AtomFeed.Text
  export type Content = AtomFeed.Content
  export type Link<TDate, TStrict extends boolean = false> = AtomFeed.Link<TDate, TStrict>
  export type Person<TStrict extends boolean = false> = AtomFeed.Person<TStrict>
  export type Category<TStrict extends boolean = false> = AtomFeed.Category<TStrict>
  export type Generator<TStrict extends boolean = false> = AtomFeed.Generator<TStrict>
  export type Source<TDate, TStrict extends boolean = false> = AtomFeed.Source<TDate, TStrict>
  export type Entry<TDate, TStrict extends boolean = false> = AtomFeed.Entry<TDate, TStrict>
  export type Feed<TDate, TStrict extends boolean = false> = AtomFeed.Feed<TDate, TStrict>
}

/** @deprecated Use `JsonFeed` instead. Removed in 4.0.0. */
export namespace Json {
  export type Author = JsonFeed.Author
  export type Attachment<TStrict extends boolean = false> = JsonFeed.Attachment<TStrict>
  export type Item<TDate, TStrict extends boolean = false> = JsonFeed.Item<TDate, TStrict>
  export type Hub<TStrict extends boolean = false> = JsonFeed.Hub<TStrict>
  export type Feed<TDate, TStrict extends boolean = false> = JsonFeed.Feed<TDate, TStrict>
}

/** @deprecated Use `RdfFeed` instead. Removed in 4.0.0. */
export namespace Rdf {
  export type Image<TDate, TStrict extends boolean = false> = RdfFeed.Image<TDate, TStrict>
  export type TextInput<TDate, TStrict extends boolean = false> = RdfFeed.TextInput<TDate, TStrict>
  export type Item<TDate, TStrict extends boolean = false> = RdfFeed.Item<TDate, TStrict>
  export type Feed<TDate, TStrict extends boolean = false> = RdfFeed.Feed<TDate, TStrict>
}
