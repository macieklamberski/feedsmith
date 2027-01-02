import type {
  ParseUtilPartial as BaseParseUtilPartial,
  DateAny,
  ParseMainOptions,
  Requirable,
  Strict,
} from '../../../common/types.js'
import type { AdminNs } from '../../../namespaces/admin/common/types.js'
import type { AnnotateNs } from '../../../namespaces/annotate/common/types.js'
import type { AtomNs } from '../../../namespaces/atom/common/types.js'
import type { CcNs } from '../../../namespaces/cc/common/types.js'
import type { ContentNs } from '../../../namespaces/content/common/types.js'
import type { DcNs } from '../../../namespaces/dc/common/types.js'
import type { DcTermsNs } from '../../../namespaces/dcterms/common/types.js'
import type { FeedBurnerNs } from '../../../namespaces/feedburner/common/types.js'
import type { GeoNs } from '../../../namespaces/geo/common/types.js'
import type { GeoRssNs } from '../../../namespaces/georss/common/types.js'
import type { ImageNs } from '../../../namespaces/image/common/types.js'
import type { MediaNs } from '../../../namespaces/media/common/types.js'
import type { OpenSearchNs } from '../../../namespaces/opensearch/common/types.js'
import type { PingbackNs } from '../../../namespaces/pingback/common/types.js'
import type { PrismNs } from '../../../namespaces/prism/common/types.js'
import type { RdfNs } from '../../../namespaces/rdf/common/types.js'
import type { SlashNs } from '../../../namespaces/slash/common/types.js'
import type { SyNs } from '../../../namespaces/sy/common/types.js'
import type { TrackbackNs } from '../../../namespaces/trackback/common/types.js'
import type { WfwNs } from '../../../namespaces/wfw/common/types.js'
import type { XmlNs } from '../../../namespaces/xml/common/types.js'

export type ParseUtilPartial<R> = BaseParseUtilPartial<R, ParseMainOptions<DateAny>>

// #region reference
export namespace RdfFeed {
  export type Image<TDate, TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec
      url: Requirable<string> // Required in spec
      rdf?: RdfNs.About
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
      rdf?: RdfNs.About
      prism?: PrismNs.ItemOrFeed<TDate>
    },
    TStrict
  >

  export type Item<TDate, TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec
      description?: string
      rdf?: RdfNs.About
      atom?: AtomNs.Entry<TDate>
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      content?: ContentNs.Item
      slash?: SlashNs.Item
      media?: MediaNs.ItemOrFeed<TStrict>
      imageNs?: ImageNs.Item<TDate, TStrict>
      feedburner?: FeedBurnerNs.Item
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      annotate?: AnnotateNs.Item
      wfw?: WfwNs.Item
      pingback?: PingbackNs.Item
      trackback?: TrackbackNs.Item
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  >

  export type Feed<TDate, TStrict extends boolean = false> = Strict<
    {
      title: Requirable<string> // Required in spec
      link: Requirable<string> // Required in spec
      description: Requirable<string> // Required in spec
      image?: Image<TDate, TStrict>
      items?: Array<Item<TDate, TStrict>>
      textInput?: TextInput<TDate, TStrict>
      rdf?: RdfNs.About
      atom?: AtomNs.Feed<TDate>
      dc?: DcNs.ItemOrFeed<TDate>
      dcterms?: DcTermsNs.ItemOrFeed<TDate>
      sy?: SyNs.Feed<TDate>
      media?: MediaNs.ItemOrFeed<TStrict>
      imageNs?: ImageNs.Feed<TDate>
      feedburner?: FeedBurnerNs.Feed<TStrict>
      opensearch?: OpenSearchNs.Feed<TStrict>
      prism?: PrismNs.ItemOrFeed<TDate>
      cc?: CcNs.ItemOrFeed
      admin?: AdminNs.Feed
      geo?: GeoNs.ItemOrFeed
      georss?: GeoRssNs.ItemOrFeed<TStrict>
      xml?: XmlNs.ItemOrFeed
    },
    TStrict
  >
}
// #endregion reference
