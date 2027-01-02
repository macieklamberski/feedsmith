// #region reference
export namespace LjNs {
  export type Feed = {
    journal?: string
    journalId?: string
    journalType?: string
  }

  export type Mood = {
    value?: string
    id?: number
  }

  export type Item = {
    music?: string
    mood?: Mood
    security?: string
    poster?: string
    posterId?: string
    posterUrl?: string
    posterUserpic?: string
    replyCount?: number
  }
}
// #endregion reference
