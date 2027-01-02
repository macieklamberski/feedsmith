import type { Requirable, Strict } from '../../../common/types.js'

// #region reference
export namespace YandexNs {
  export type Logo = {
    type?: string
    value?: string
  }

  export type Analytics<TStrict extends boolean = false> = Strict<
    {
      type: Requirable<string> // Required in spec
      id?: string
      params?: string
      url?: string
    },
    TStrict
  >

  export type AdNetwork = {
    type?: string
    id?: string
    turboAdId?: string
    value?: string
  }

  export type RelatedLink = {
    url?: string
    img?: string
    value?: string
  }

  export type Related = {
    type?: string
    links?: Array<RelatedLink>
  }

  export type CommentText = {
    origin?: string
    originName?: string
    logo?: string
    anchor?: string
    value?: string
  }

  export type OfficialComment = {
    commentText?: CommentText
    bindTos?: Array<string>
  }

  export type Feed<TStrict extends boolean = false> = {
    /** @deprecated Defined only by older Yandex News requirements. */
    logos?: Array<Logo>
    /** @deprecated Defined only by older Yandex News and Turbo pages requirements. */
    analytics?: Array<Analytics<TStrict>>
    /** @deprecated Defined only by older Yandex News and Turbo pages requirements. */
    adNetworks?: Array<AdNetwork>
  }

  export type Item = {
    fullText?: string
    genre?: string
    themeTags?: Array<string>
    /** @deprecated Defined only by older Yandex News and Turbo pages requirements. */
    related?: Related
    /** @deprecated Defined only by older Yandex News requirements. */
    online?: string
    /** @deprecated Defined only by older Yandex News requirements. */
    tags?: Array<string>
    /** @deprecated Defined only by older Yandex News requirements. */
    officialComment?: OfficialComment
  }
}
// #endregion reference
