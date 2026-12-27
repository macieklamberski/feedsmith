import type {
  GenerateUtil as BaseGenerateUtil,
  ParseMainOptions as BaseParseMainOptions,
  ParseUtilPartial as BaseParseUtilPartial,
  DateAny,
  Requirable,
  Strict,
} from '../../../common/types.js'
import type { ActivityNs } from '../../../namespaces/activity/common/types.js'
import type { AdminNs } from '../../../namespaces/admin/common/types.js'
import type { AppNs } from '../../../namespaces/app/common/types.js'
import type { ArxivNs } from '../../../namespaces/arxiv/common/types.js'
import type { CcNs } from '../../../namespaces/cc/common/types.js'
import type { CreativeCommonsNs } from '../../../namespaces/creativecommons/common/types.js'
import type { DcNs } from '../../../namespaces/dc/common/types.js'
import type { DcTermsNs } from '../../../namespaces/dcterms/common/types.js'
import type { FeedBurnerNs } from '../../../namespaces/feedburner/common/types.js'
import type { GeoNs } from '../../../namespaces/geo/common/types.js'
import type { GeoRssNs } from '../../../namespaces/georss/common/types.js'
import type { GooglePlayNs } from '../../../namespaces/googleplay/common/types.js'
import type { ItunesNs } from '../../../namespaces/itunes/common/types.js'
import type { MediaNs } from '../../../namespaces/media/common/types.js'
import type { OpenSearchNs } from '../../../namespaces/opensearch/common/types.js'
import type { PingbackNs } from '../../../namespaces/pingback/common/types.js'
import type { PrismNs } from '../../../namespaces/prism/common/types.js'
import type { PscNs } from '../../../namespaces/psc/common/types.js'
import type { SlashNs } from '../../../namespaces/slash/common/types.js'
import type { SyNs } from '../../../namespaces/sy/common/types.js'
import type { ThrNs } from '../../../namespaces/thr/common/types.js'
import type { TrackbackNs } from '../../../namespaces/trackback/common/types.js'
import type { WfwNs } from '../../../namespaces/wfw/common/types.js'
import type { XmlNs } from '../../../namespaces/xml/common/types.js'
import type { YtNs } from '../../../namespaces/yt/common/types.js'

export type ParseMainOptions<TDate> = BaseParseMainOptions<TDate> & {
  prefix?: string
  asNamespace?: boolean
}

export type GenerateMainOptions = {
  prefix?: string
  asNamespace?: boolean
}

export type ParseUtilPartial<R> = BaseParseUtilPartial<R, ParseMainOptions<DateAny>>

export type GenerateUtil<V> = BaseGenerateUtil<V, GenerateMainOptions>

// #region reference
export namespace AtomFeed {
  export type Text = {
    value: string
    type?: string
    xml?: XmlNs.ItemOrFeed
  }

  export type Content = {
    value?: string
    type?: string
    src?: string
    xml?: XmlNs.ItemOrFeed
  }

  export type Link<TDate, TStrict extends boolean = false> = Strict<
    {
      href: Requirable<string> // Required in spec
      rel?: string
      type?: string
      hreflang?: string
      title?: string
      length?: number
      thr?: ThrNs.Link<TDate>
    },
    TStrict
  >

  export type Person<TStrict extends boolean = false> = Strict<
    {
      name: Requirable<string> // Required in spec
      uri?: string
      email?: string
      arxiv?: ArxivNs.Author
    },
    TStrict
  >

  // Activity Streams describes the actor on atom:author only, per its section 3.2.3.
  export type Author<TDate, TStrict extends boolean = false> = Person<TStrict> & {
    activity?: ActivityNs.Person<TDate, TStrict>
  }

  export type Category<TStrict extends boolean = false> = Strict<
    {
      term: Requirable<string> // Required in spec
      scheme?: string
      label?: string
    },
    TStrict
  >

  export type Generator<TStrict extends boolean = false> = Strict<
    {
      text: Requirable<string> // Required in spec
      uri?: string
      version?: string
    },
    TStrict
  >

  export type Source<TDate, TStrict extends boolean = false> = {
    authors?: Array<Author<TDate, TStrict>>
    categories?: Array<Category<TStrict>>
    contributors?: Array<Person<TStrict>>
    generator?: Generator<TStrict>
    icon?: string
    id?: string
    links?: Array<Link<TDate, TStrict>>
    logo?: string
    rights?: Text
    subtitle?: Text
    title?: Text
    updated?: TDate
  }

  export type Entry<TDate, TStrict extends boolean = false> = Strict<
    {
      authors?: Array<Author<TDate, TStrict>>
      categories?: Array<Category<TStrict>>
      content?: Content
      contributors?: Array<Person<TStrict>>
      id: Requirable<string> // Required in spec
      links?: Array<Link<TDate, TStrict>>
      published?: TDate
      rights?: Text
      source?: Source<TDate, TStrict>
      summary?: Text
      title: Requirable<Text> // Required in spec
      updated: Requirable<TDate> // Required in spec
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      slash?: SlashNs.Item
      itunes?: ItunesNs.Item
      psc?: PscNs.Item<TStrict>
      media?: MediaNs.ItemOrFeed<TStrict>
      googleplay?: GooglePlayNs.Item<TStrict>
      feedburner?: FeedBurnerNs.Item
      arxiv?: ArxivNs.Entry
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      creativeCommons?: CreativeCommonsNs.ItemOrFeed
      thr?: ThrNs.Item<TStrict>
      app?: AppNs.Entry<TDate>
      wfw?: WfwNs.Item
      pingback?: PingbackNs.Item
      trackback?: TrackbackNs.Item
      activity?: ActivityNs.Entry<TDate>
      yt?: YtNs.Item
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  >

  export type Feed<TDate, TStrict extends boolean = false> = Strict<
    {
      authors?: Array<Author<TDate, TStrict>>
      categories?: Array<Category<TStrict>>
      contributors?: Array<Person<TStrict>>
      generator?: Generator<TStrict>
      icon?: string
      id: Requirable<string> // Required in spec
      links?: Array<Link<TDate, TStrict>>
      logo?: string
      rights?: Text
      subtitle?: Text
      title: Requirable<Text> // Required in spec
      updated: Requirable<TDate> // Required in spec
      entries?: Array<Entry<TDate, TStrict>>
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      sy?: SyNs.Feed<TDate>
      itunes?: ItunesNs.Feed<TStrict>
      media?: MediaNs.ItemOrFeed<TStrict>
      googleplay?: GooglePlayNs.Feed<TStrict>
      feedburner?: FeedBurnerNs.Feed<TStrict>
      opensearch?: OpenSearchNs.Feed<TStrict>
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      creativeCommons?: CreativeCommonsNs.ItemOrFeed
      admin?: AdminNs.Feed
      pingback?: PingbackNs.Feed
      yt?: YtNs.Feed
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  >
}
// #endregion reference
