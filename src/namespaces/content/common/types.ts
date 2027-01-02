import type { Requirable, Strict } from '../../../common/types.js'

// #region reference
export namespace ContentNs {
  export type ContentItem<TStrict extends boolean = false> = Strict<
    {
      about?: string
      format: Requirable<string> // Required in spec
      encoding?: string
      value?: string // Required in spec if no about is present
    },
    TStrict
  >

  export type Item<TStrict extends boolean = false> = {
    encoded?: string
    format?: string
    encoding?: string
    items?: Array<ContentItem<TStrict>>
  }

  export type Feed<TStrict extends boolean = false> = {
    items?: Array<ContentItem<TStrict>>
  }
}
// #endregion reference
