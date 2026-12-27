import { describe, expectTypeOf, it } from 'bun:test'
import type { Atom, Json, Rdf, Rss } from './deprecated.js'
import type { AtomFeed } from './feeds/atom/common/types.js'
import type { JsonFeed } from './feeds/json/common/types.js'
import type { RdfFeed } from './feeds/rdf/common/types.js'
import type { RssFeed } from './feeds/rss/common/types.js'

type AssertAlias = () => void

const aliasCases: Record<string, AssertAlias> = {
  'Rss.Person': () => expectTypeOf<Rss.Person>().toEqualTypeOf<RssFeed.Person>(),
  'Rss.Category': () => expectTypeOf<Rss.Category<true>>().toEqualTypeOf<RssFeed.Category<true>>(),
  'Rss.Cloud': () => expectTypeOf<Rss.Cloud<true>>().toEqualTypeOf<RssFeed.Cloud<true>>(),
  'Rss.Image': () =>
    expectTypeOf<Rss.Image<string, true>>().toEqualTypeOf<RssFeed.Image<string, true>>(),
  'Rss.TextInput': () =>
    expectTypeOf<Rss.TextInput<string, true>>().toEqualTypeOf<RssFeed.TextInput<string, true>>(),
  'Rss.Enclosure': () =>
    expectTypeOf<Rss.Enclosure<true>>().toEqualTypeOf<RssFeed.Enclosure<true>>(),
  'Rss.SkipHours': () => expectTypeOf<Rss.SkipHours>().toEqualTypeOf<RssFeed.SkipHours>(),
  'Rss.SkipDays': () => expectTypeOf<Rss.SkipDays>().toEqualTypeOf<RssFeed.SkipDays>(),
  'Rss.Guid': () => expectTypeOf<Rss.Guid<true>>().toEqualTypeOf<RssFeed.Guid<true>>(),
  'Rss.Source': () => expectTypeOf<Rss.Source<true>>().toEqualTypeOf<RssFeed.Source<true>>(),
  'Rss.Item': () =>
    expectTypeOf<Rss.Item<string, true>>().toEqualTypeOf<RssFeed.Item<string, true>>(),
  'Rss.Feed': () =>
    expectTypeOf<Rss.Feed<string, true>>().toEqualTypeOf<RssFeed.Feed<string, true>>(),
  'Atom.Text': () => expectTypeOf<Atom.Text>().toEqualTypeOf<AtomFeed.Text>(),
  'Atom.Content': () => expectTypeOf<Atom.Content>().toEqualTypeOf<AtomFeed.Content>(),
  'Atom.Link': () =>
    expectTypeOf<Atom.Link<string, true>>().toEqualTypeOf<AtomFeed.Link<string, true>>(),
  'Atom.Person': () => expectTypeOf<Atom.Person<true>>().toEqualTypeOf<AtomFeed.Person<true>>(),
  'Atom.Category': () =>
    expectTypeOf<Atom.Category<true>>().toEqualTypeOf<AtomFeed.Category<true>>(),
  'Atom.Generator': () =>
    expectTypeOf<Atom.Generator<true>>().toEqualTypeOf<AtomFeed.Generator<true>>(),
  'Atom.Source': () =>
    expectTypeOf<Atom.Source<string, true>>().toEqualTypeOf<AtomFeed.Source<string, true>>(),
  'Atom.Entry': () =>
    expectTypeOf<Atom.Entry<string, true>>().toEqualTypeOf<AtomFeed.Entry<string, true>>(),
  'Atom.Feed': () =>
    expectTypeOf<Atom.Feed<string, true>>().toEqualTypeOf<AtomFeed.Feed<string, true>>(),
  'Json.Author': () => expectTypeOf<Json.Author>().toEqualTypeOf<JsonFeed.Author>(),
  'Json.Attachment': () =>
    expectTypeOf<Json.Attachment<true>>().toEqualTypeOf<JsonFeed.Attachment<true>>(),
  'Json.Item': () =>
    expectTypeOf<Json.Item<string, true>>().toEqualTypeOf<JsonFeed.Item<string, true>>(),
  'Json.Hub': () => expectTypeOf<Json.Hub<true>>().toEqualTypeOf<JsonFeed.Hub<true>>(),
  'Json.Feed': () =>
    expectTypeOf<Json.Feed<string, true>>().toEqualTypeOf<JsonFeed.Feed<string, true>>(),
  'Rdf.Image': () =>
    expectTypeOf<Rdf.Image<string, true>>().toEqualTypeOf<RdfFeed.Image<string, true>>(),
  'Rdf.TextInput': () =>
    expectTypeOf<Rdf.TextInput<string, true>>().toEqualTypeOf<RdfFeed.TextInput<string, true>>(),
  'Rdf.Item': () =>
    expectTypeOf<Rdf.Item<string, true>>().toEqualTypeOf<RdfFeed.Item<string, true>>(),
  'Rdf.Feed': () =>
    expectTypeOf<Rdf.Feed<string, true>>().toEqualTypeOf<RdfFeed.Feed<string, true>>(),
}

const aliasNames = Object.keys(aliasCases)

describe('deprecated', () => {
  it.each(aliasNames)('should keep %s equal to its new type', (name) => {
    aliasCases[name]()
  })
})
