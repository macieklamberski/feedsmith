import type { Requirable, Strict } from '../../../common/types.js'

// #region reference
export namespace PhotoNs {
  export type Item<TStrict extends boolean = false> = Strict<
    {
      thumbnail: Requirable<string> // Required in spec
      imgsrc: Requirable<string> // Required in spec
    },
    TStrict
  >
}
// #endregion reference
