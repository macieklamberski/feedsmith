import type {
  GenerateUtil as BaseGenerateUtil,
  ParseUtilPartial as BaseParseUtilPartial,
  DateAny,
  ParseMainOptions,
  Requirable,
  Strict,
} from '../../../common/types.js'
import type { AcastNs } from '../../../namespaces/acast/common/types.js'
import type { AdminNs } from '../../../namespaces/admin/common/types.js'
import type { AnnotateNs } from '../../../namespaces/annotate/common/types.js'
import type { ArxivNs } from '../../../namespaces/arxiv/common/types.js'
import type { AtomNs } from '../../../namespaces/atom/common/types.js'
import type { BlogChannelNs } from '../../../namespaces/blogchannel/common/types.js'
import type { CcNs } from '../../../namespaces/cc/common/types.js'
import type { ContentNs } from '../../../namespaces/content/common/types.js'
import type { CreativeCommonsNs } from '../../../namespaces/creativecommons/common/types.js'
import type { DcNs } from '../../../namespaces/dc/common/types.js'
import type { DcTermsNs } from '../../../namespaces/dcterms/common/types.js'
import type { FeedBurnerNs } from '../../../namespaces/feedburner/common/types.js'
import type { FeedPressNs } from '../../../namespaces/feedpress/common/types.js'
import type { GeoNs } from '../../../namespaces/geo/common/types.js'
import type { GeoRssNs } from '../../../namespaces/georss/common/types.js'
import type { GooglePlayNs } from '../../../namespaces/googleplay/common/types.js'
import type { ImageNs } from '../../../namespaces/image/common/types.js'
import type { ItunesNs } from '../../../namespaces/itunes/common/types.js'
import type { MediaNs } from '../../../namespaces/media/common/types.js'
import type { OpenSearchNs } from '../../../namespaces/opensearch/common/types.js'
import type { PingbackNs } from '../../../namespaces/pingback/common/types.js'
import type { PodcastNs } from '../../../namespaces/podcast/common/types.js'
import type { PrismNs } from '../../../namespaces/prism/common/types.js'
import type { PscNs } from '../../../namespaces/psc/common/types.js'
import type { RawVoiceNs } from '../../../namespaces/rawvoice/common/types.js'
import type { SlashNs } from '../../../namespaces/slash/common/types.js'
import type { SourceNs } from '../../../namespaces/source/common/types.js'
import type { SpotifyNs } from '../../../namespaces/spotify/common/types.js'
import type { SyNs } from '../../../namespaces/sy/common/types.js'
import type { ThrNs } from '../../../namespaces/thr/common/types.js'
import type { TrackbackNs } from '../../../namespaces/trackback/common/types.js'
import type { WfwNs } from '../../../namespaces/wfw/common/types.js'
import type { XmlNs } from '../../../namespaces/xml/common/types.js'

export type ParseUtilPartial<R> = BaseParseUtilPartial<R, ParseMainOptions<DateAny>>

export type GenerateUtil<V> = BaseGenerateUtil<V>

// #region reference
export namespace RssFeed {
  export type Person = {
    name?: string
    email?: string
    // Parse-only. Extracted from URLs found in person strings. Not included in generated output, as
    // the RSS spec has no standard way to encode links in person fields.
    link?: string
  }

  export type Category<TStrict extends boolean = false> = Strict<
    {
      name: Requirable<string> // Required in spec
      domain?: string
    },
    TStrict
  >

  export type Cloud<TStrict extends boolean = false> = Strict<
    {
      domain: Requirable<string> // Required in spec
      port: Requirable<number> // Required in spec
      path: Requirable<string> // Required in spec
      registerProcedure: Requirable<string> // Required in spec
      protocol: Requirable<string> // Required in spec
    },
    TStrict
  >

  export type Image<TDate, TStrict extends boolean = false> = Strict<
    {
      url: Requirable<string> // Required in spec
      title: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec
      description?: string
      height?: number
      width?: number
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
    },
    TStrict
  >

  export type TextInput<TDate, TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      description: Requirable<string> // Required in spec
      name: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec
      prism?: PrismNs.ItemOrFeed<TDate>
    },
    TStrict
  >

  export type Enclosure<TStrict extends boolean = false> = Strict<
    {
      url: Requirable<string> // Required in spec
      length: Requirable<number> // Required in spec
      type: Requirable<string> // Required in spec
    },
    TStrict
  >

  export type SkipHours = Array<number>

  export type SkipDays = Array<string>

  export type Guid<TStrict extends boolean = false> = Strict<
    {
      value: Requirable<string> // Required in spec
      isPermaLink?: boolean
    },
    TStrict
  >

  export type Source<TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      url: Requirable<string> // Required in spec
    },
    TStrict
  >

  export type Item<TDate, TStrict extends boolean = false> = Strict<
    {
      title?: string // At least one of title or description is required in spec
      link?: string
      description?: string // At least one of title or description is required in spec
      authors?: Array<Person>
      categories?: Array<Category<TStrict>>
      comments?: string
      enclosures?: Array<Enclosure<TStrict>>
      guid?: Guid<TStrict>
      pubDate?: TDate
      expirationDate?: TDate
      source?: Source<TStrict>
      atom?: AtomNs.Entry<TDate>
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      content?: ContentNs.Item
      slash?: SlashNs.Item
      itunes?: ItunesNs.Item
      podcast?: PodcastNs.Item<TStrict>
      psc?: PscNs.Item<TStrict>
      media?: MediaNs.ItemOrFeed<TStrict>
      imageNs?: ImageNs.Item<TDate, TStrict>
      googleplay?: GooglePlayNs.Item<TStrict>
      spotify?: SpotifyNs.Item<TStrict>
      acast?: AcastNs.Item
      rawvoice?: RawVoiceNs.Item<TStrict>
      feedburner?: FeedBurnerNs.Item
      arxiv?: ArxivNs.Entry
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      creativeCommons?: CreativeCommonsNs.ItemOrFeed
      thr?: ThrNs.Item<TStrict>
      annotate?: AnnotateNs.Item
      wfw?: WfwNs.Item
      pingback?: PingbackNs.Item
      trackback?: TrackbackNs.Item
      sourceNs?: SourceNs.Item<TStrict>
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  > &
    (TStrict extends true ? { title: string } | { description: string } : unknown)

  export type Feed<TDate, TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec (but may be missing when atom:link rel="self" is present)
      description: Requirable<string> // Required in spec
      language?: string
      copyright?: string
      managingEditor?: Person
      webMaster?: Person
      pubDate?: TDate
      lastBuildDate?: TDate
      categories?: Array<Category<TStrict>>
      generator?: string
      docs?: string
      cloud?: Cloud<TStrict>
      ttl?: number
      image?: Image<TDate, TStrict>
      rating?: string
      textInput?: TextInput<TDate, TStrict>
      skipHours?: Array<number>
      skipDays?: Array<string>
      items?: Array<Item<TDate, TStrict>>
      atom?: AtomNs.Feed<TDate>
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      sy?: SyNs.Feed<TDate>
      itunes?: ItunesNs.Feed<TStrict>
      podcast?: PodcastNs.Feed<TDate, TStrict>
      media?: MediaNs.ItemOrFeed<TStrict>
      imageNs?: ImageNs.Feed<TDate>
      googleplay?: GooglePlayNs.Feed<TStrict>
      spotify?: SpotifyNs.Feed<TStrict>
      acast?: AcastNs.Feed
      rawvoice?: RawVoiceNs.Feed<TDate, TStrict>
      feedburner?: FeedBurnerNs.Feed<TStrict>
      feedpress?: FeedPressNs.Feed
      opensearch?: OpenSearchNs.Feed<TStrict>
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      creativeCommons?: CreativeCommonsNs.ItemOrFeed
      admin?: AdminNs.Feed
      pingback?: PingbackNs.Feed
      sourceNs?: SourceNs.Feed<TStrict>
      blogChannel?: BlogChannelNs.Feed
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  >
}
// #endregion reference
