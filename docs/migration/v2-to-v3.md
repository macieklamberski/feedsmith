---
title: Migrate from 2.x to 3.x
---

# Migrate from 2.x to 3.x

This guide covers all breaking changes when upgrading from Feedsmith 2.x to 3.x. Each breaking change is detailed with specific upgrade steps and examples.

> [!IMPORTANT]
> Version 3.x inverts the default behavior: feeds are now lenient by default (all fields optional), with strict mode available as an opt-in via `{ strict: true }`.

## Installation

Update your package to the latest 3.x version:

```bash
npm install feedsmith@latest
```

## Migration Checklist

Use this checklist to ensure a complete migration:

- Remove `{ lenient: true }` from all generate function calls
- Add `{ strict: true }` where you need compile-time validation of required fields
- Update type parameters if using strict types directly (add `true` as last parameter)
- Remove `DeepPartial` from imports
- Change `feedsmith/types` imports to `feedsmith`
- Update Atom text fields (`title`, `subtitle`, `rights`, `summary`): read `.value` instead of plain string, generate with `{ value: '...' }` instead of plain string
- Update Atom `entry.content` usage: read `content?.value` instead of `content`, generate with `{ value: '...' }` instead of plain string
- Update RSS person fields (`managingEditor`, `webMaster`, `authors`): read `.email`/`.name` instead of plain string, generate with `{ email: '...', name: '...' }` instead of plain string
- Replace Media namespace deprecated field (`group` → `groups`)
- Replace Podcast namespace deprecated fields (`location` → `locations`, `value` → `values`, `chats` → `chat`)
- Replace Dublin Core singular fields with plural arrays (e.g., `title` → `titles`)
- Replace Dublin Core Terms singular fields with plural arrays (e.g., `title` → `titles`)
- Rename type imports: `Rss` → `RssFeed`, `Atom` → `AtomFeed`, `Json` → `JsonFeed`, `Rdf` → `RdfFeed`
- Test feed generation to ensure output is correct
- Update error handling to use `DetectError`, `MalformedError`, `ParseError`, and `GenerateError` instead of generic `Error`

## Breaking Changes

### Strict Mode Now Opt-In

In version 2.x, generate functions enforced spec-required fields by default and to make all fields optional, it required passing `{ lenient: true }`. In 3.x, this is inverted: all fields are optional by default and `{ strict: true }` enables compile-time validation of spec-required fields.

#### Before (2.x)
```typescript
import { generateRssFeed } from 'feedsmith'

// Strict mode (default) - required fields and Date objects
const xml = generateRssFeed({
  title: 'My Blog',
  description: 'A blog about things',
  pubDate: new Date('2024-01-01'),
})

// Lenient mode - all optional, string dates accepted
const xml = generateRssFeed({
  title: 'My Blog',
  pubDate: '2024-01-01T00:00:00Z',
}, { lenient: true })
```

#### After (3.x)
```typescript
import { generateRssFeed } from 'feedsmith'

// Lenient mode (default) - all optional, string dates accepted
const xml = generateRssFeed({
  title: 'My Blog',
  pubDate: '2024-01-01T00:00:00Z',
})

// Strict mode - required fields and Date objects
const xml = generateRssFeed({
  title: 'My Blog',
  description: 'A blog about things',
  pubDate: new Date('2024-01-01'),
}, { strict: true })
```

#### Migration Steps
1. Remove `{ lenient: true }` from all generate function calls (it's now the default)
2. Add `{ strict: true }` if you want to preserve v2's default strict behavior

### All Type Fields Now Optional by Default

Related to the above, previously required fields in type definitions are now optional by default. Pass `true` as the strict type parameter if you need compile-time enforcement.

#### Before (2.x)
```typescript
import type { Atom } from 'feedsmith/types'

// TypeScript enforced required fields
const entry: Atom.Entry<Date> = {
  id: 'https://example.com/post/1',
  title: 'Post Title',
  updated: new Date('2024-01-01'),
}
```

#### After (3.x)
```typescript
import type { AtomFeed } from 'feedsmith'

// All fields optional by default
const entry: AtomFeed.Entry<Date> = {
  title: { value: 'Post Title' },
}

// Pass `true` for compile-time enforcement
const strictEntry: AtomFeed.Entry<Date, true> = {
  id: 'https://example.com/post/1',
  title: { value: 'Post Title' },
  updated: new Date('2024-01-01'),
}
```

#### Migration Steps
1. If you relied on TypeScript to enforce required fields, add `true` as the last type parameter
2. Alternatively, add runtime validation for required fields

### `DeepPartial` Type Removed

The `DeepPartial` utility type has been removed. Since all type fields are now optional by default, this type is no longer needed.

#### Before (2.x)
```typescript
import type { DeepPartial, Rss } from 'feedsmith/types'

const processFeed = (feed: DeepPartial<Rss.Feed<string>>) => {
  console.log(feed.title)
}
```

#### After (3.x)
```typescript
import type { RssFeed } from 'feedsmith'

// All fields already optional - DeepPartial not needed
const processFeed = (feed: RssFeed.Feed<string>) => {
  console.log(feed.title)
}
```

#### Migration Steps
1. Remove `DeepPartial` from your imports
2. Use base types directly (`RssFeed.Feed`, `AtomFeed.Feed`, etc.)

### Types Entry Point Removed

The `feedsmith/types` entry point has been removed. All types are now exported from the main `feedsmith` entry point. The generic aliases deprecated in 2.x (`RssFeed<TDate>`, `AtomFeed<TDate>`, `JsonFeed<TDate>`, `RdfFeed<TDate>`, `Opml<TDate>`) have been removed. `RssFeed`, `AtomFeed`, `JsonFeed` and `RdfFeed` are now the [format type namespaces](#format-type-namespaces-renamed), and `Opml` is the OPML one.

#### Before (2.x)
```typescript
import type { Rss } from 'feedsmith/types'
import { parseRssFeed } from 'feedsmith'
```

#### After (3.x)
```typescript
import { type RssFeed, parseRssFeed } from 'feedsmith'
```

#### Migration Steps
1. Change `feedsmith/types` imports to `feedsmith`
2. Replace the removed generic aliases: `RssFeed<Date>` → `RssFeed.Feed<Date>`, `AtomFeed<Date>` → `AtomFeed.Feed<Date>`, `Opml<Date>` → `Opml.Document<Date>`, etc.

### Atom text fields changed from string to object

The `title`, `subtitle`, `rights`, and `summary` fields on Atom feeds and entries were previously flattened to strings. This meant any additional attributes like `type` (indicating whether the text is plain text, HTML, or XHTML) and XML namespace declarations were lost during parsing. In the new version, they use the `AtomFeed.Text` object that preserves these attributes, properly representing the [Atom text construct](https://www.rfc-editor.org/rfc/rfc4287#section-3.1).

The affected fields are:
- **Feed**: `title`, `subtitle`, `rights`
- **Entry**: `title`, `summary`, `rights`
- **Source** (in entry): `title`, `subtitle`, `rights`

```xml
<title type="html">My &lt;em&gt;Blog&lt;/em&gt;</title>
```

#### Before (2.x)
```typescript
// Parsing
const feed = parseAtomFeed(xml)
const title = feed.title // string
const subtitle = feed.subtitle // string
const rights = feed.entries?.[0]?.rights // string

// Generating
const xml = generateAtomFeed({
  title: 'My Blog',
  subtitle: 'A blog about things',
})
```

#### After (3.x)
```typescript
// Parsing
const feed = parseAtomFeed(xml)
const title = feed.title?.value // string (text content)
const titleType = feed.title?.type // e.g. 'html', 'xhtml', 'text'
const subtitle = feed.subtitle?.value // string
const rights = feed.entries?.[0]?.rights?.value // string

// Generating
const xml = generateAtomFeed({
  title: { value: 'My Blog' },
  subtitle: { value: 'A blog about things', type: 'text' },
})
```

#### Migration Steps
1. Replace reads with `.value` (e.g., `feed.title` → `feed.title?.value`)
2. Update generate calls: `title: 'text'` → `title: { value: 'text' }`
3. Optionally use `type` for richer text metadata (`'text'`, `'html'`, `'xhtml'`)

### Atom Entry `content` changed from string to object

The `content` field on Atom entries was previously flattened to a string. This meant, any additional attributes like `type` (indicating content type), `src` (remote content URI), and XML namespace declarations were lost during parsing. In the new version, it is replaced with the `AtomFeed.Content` object that preserves these attributes, properly representing the [Atom content construct](https://www.rfc-editor.org/rfc/rfc4287#section-4.1.3).

```xml
<content type="xhtml" xml:base="http://example.org/entry/1" xml:lang="en-US">
  Text
</content>
```

#### Before (2.x)
```typescript
// Parsing
const feed = parseAtomFeed(xml)
const content = feed.entries?.[0]?.content // string

// Generating
const xml = generateAtomFeed({
  entries: [{ content: '<p>Hello</p>' }],
})
```

#### After (3.x)
```typescript
// Parsing
const feed = parseAtomFeed(xml)
const content = feed.entries?.[0]?.content?.value // string (text content)
const type = feed.entries?.[0]?.content?.type // e.g. 'html', 'xhtml', 'text'
const src = feed.entries?.[0]?.content?.src // remote content URI

// Generating
const xml = generateAtomFeed({
  entries: [{ content: { value: '<p>Hello</p>', type: 'html' } }],
})
```

#### Migration Steps
1. Replace `entry.content` reads with `entry.content?.value`
2. Update generate calls: `content: 'text'` → `content: { value: 'text' }`
3. Optionally use `type` and `src` for richer content metadata

### Atom `type="xhtml"` Values Are Now Plain HTML

Parsing of `type="xhtml"` text constructs and content now conforms to [RFC 4287 §3.1.1.3](https://www.rfc-editor.org/rfc/rfc4287#section-3.1.1.3), and the parsed value is the plain HTML the spec describes. The same applies to `type="application/xhtml+xml"` (the Atom 0.3 spelling) and to Atom text constructs embedded in RSS items. Four things changed:

- The wrapper `<div>` is stripped: the spec excludes it from the content
- `xml:base` and `xml:lang` declared on the stripped wrapper fold into the construct's `xml` object, where the element's own declarations already live. The wrapper is the inner scope, so its `lang` replaces the element's, and its `base` resolves against the element's when relative. The `base` is surfaced as declared, not resolved against feed or entry level declarations, which stay on their own levels
- The `xhtml:` prefix is removed from every tag when the feed binds the XHTML namespace to a prefix
- Escaped characters are no longer decoded: inside an xhtml construct `&lt;` stands for the literal character, so an email address like `From: Sean &lt;sean@intel.com&gt;` survives instead of becoming a tag that HTML parsers swallow. A CDATA section also means literal text, so `<![CDATA[a < b]]>` comes out as `a &lt; b`

A value without the wrapper `<div>` does not follow the spec and is decoded as before, so feeds that label escaped HTML as `xhtml` keep working.

```xml
<content type="xhtml">
  <xhtml:div xmlns:xhtml="http://www.w3.org/1999/xhtml">
    <xhtml:p>a &lt; b</xhtml:p>
  </xhtml:div>
</content>
```

#### Before (2.x)
```typescript
const content = feed.entries?.[0]?.content?.value
// '<xhtml:div xmlns:xhtml="http://www.w3.org/1999/xhtml"><xhtml:p>a < b</xhtml:p></xhtml:div>'
```

#### After (3.x)
```typescript
const content = feed.entries?.[0]?.content?.value
// '<p>a &lt; b</p>'
```

Generating works in the other direction: a `type="xhtml"` value is emitted as markup inside a single `<div xmlns="http://www.w3.org/1999/xhtml">` wrapper instead of as escaped text or CDATA. A bare `&` is escaped as `&amp;`. A value that is still not well-formed XML (unclosed tags like `<br>`, an HTML-only entity like `&nbsp;`) is emitted as escaped text under `type="html"` instead, and so is a value that holds both a CDATA section and a bare `&`.

#### Migration Steps
1. Drop any code that strips the wrapper `<div>` or the `xhtml:` prefix: the parser does it
2. Render the value as HTML, not as XML
3. Note that a construct whose wrapper is empty (`<div/>`) now yields no value at all: `entry.content` keeps its other fields but loses `value`, while `title`, `summary`, `subtitle`, and `rights` become `undefined`
4. When generating with `type="xhtml"`, pass the inner markup without the wrapper `<div>` and keep it well-formed (XHTML-style closed tags)

### RSS Person Fields Changed from Strings to Objects

The `managingEditor`, `webMaster`, and `authors` fields on RSS feeds and items were previously plain strings (e.g., `'editor@example.com (Editor Name)'`). In the new version, they use the `RssFeed.Person` object that preserves structured data, properly representing the [RSS person construct](https://www.rssboard.org/rss-specification#ltauthorgtSubelementOfLtitemgt).

The affected fields are:
- **Feed**: `managingEditor`, `webMaster`
- **Item**: `authors`

```xml
<managingEditor>editor@example.com (Editor Name)</managingEditor>
<author>john@example.com (John Doe)</author>
```

#### Before (2.x)
```typescript
// Parsing
const feed = parseRssFeed(xml)
const editor = feed.managingEditor // 'editor@example.com (Editor Name)'
const author = feed.items?.[0]?.authors?.[0] // 'john@example.com (John Doe)'

// Generating
const xml = generateRssFeed({
  managingEditor: 'editor@example.com (Editor Name)',
  items: [{ authors: ['john@example.com (John Doe)'] }],
})
```

#### After (3.x)
```typescript
// Parsing
const feed = parseRssFeed(xml)
const editor = feed.managingEditor // { email: 'editor@example.com', name: 'Editor Name' }
const author = feed.items?.[0]?.authors?.[0] // { email: 'john@example.com', name: 'John Doe' }

// Generating
const xml = generateRssFeed({
  managingEditor: { email: 'editor@example.com', name: 'Editor Name' },
  items: [{ authors: [{ email: 'john@example.com', name: 'John Doe' }] }],
})
```

> [!NOTE]
> The `link` property on `RssFeed.Person` is parse-only: it is extracted from URLs found in the person string but is not included in generated XML output, as RSS spec does not define a standard way to encode links in person fields.

#### Migration Steps
1. Replace string reads with object property access (e.g., `feed.managingEditor` → `feed.managingEditor?.email`)
2. Update generate calls: `'email (Name)'` → `{ email: 'email', name: 'Name' }`

### Media Namespace: Deprecated Field Removed

The deprecated `group` field has been removed to align with the [Media RSS specification](https://www.rssboard.org/media-rss):
- `group` → `groups` (spec allows multiple `media:group` elements)

#### Before (2.x)
```typescript
const feed = parseRssFeed(xml)
const group = feed.media?.group
```

#### After (3.x)
```typescript
const feed = parseRssFeed(xml)
const group = feed.media?.groups?.[0]
```

#### Migration Steps
1. Replace `group` with `groups`
2. Access the first element: `media.group` → `media.groups?.[0]`

### Podcast Namespace: Deprecated Fields Removed

Deprecated fields have been removed to align with the [Podcasting 2.0 specification](https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/1.0.md):

- `location` → `locations` (spec allows multiple `podcast:location` elements)
- `value` → `values` (spec allows multiple `podcast:value` elements)
- `chats` → `chat` (spec allows only one `podcast:chat` element)

#### Before (2.x)
```typescript
const feed = parseRssFeed(xml)
const location = feed.items?.[0]?.podcast?.location
const value = feed.items?.[0]?.podcast?.value
const chat = feed.items?.[0]?.podcast?.chats?.[0]
```

#### After (3.x)
```typescript
const feed = parseRssFeed(xml)
const location = feed.items?.[0]?.podcast?.locations?.[0]
const value = feed.items?.[0]?.podcast?.values?.[0]
const chat = feed.items?.[0]?.podcast?.chat
```

#### Migration Steps
1. Replace `location` with `locations` (wrap in array)
2. Replace `value` with `values` (wrap in array)
3. Replace `chats` with `chat` (use `chats[0]` if you had multiple)

### Dublin Core Namespace: Singular Fields Removed

Deprecated singular fields have been removed to align with the [Dublin Core specification](https://www.dublincore.org/specifications/dublin-core/dces/) where all elements are repeatable:

- `title` → `titles`
- `creator` → `creators`
- `subject` → `subjects`
- `description` → `descriptions`
- `publisher` → `publishers`
- `contributor` → `contributors`
- `date` → `dates`
- `type` → `types`
- `format` → `formats`
- `identifier` → `identifiers`
- `source` → `sources`
- `language` → `languages`
- `relation` → `relations`
- `coverage` (now array)
- `rights` (now array)

#### Before (2.x)
```typescript
const feed = parseRssFeed(xml)
const title = feed.dc?.title
const creator = feed.dc?.creator
const coverage = feed.dc?.coverage
```

#### After (3.x)
```typescript
const feed = parseRssFeed(xml)
const title = feed.dc?.titles?.[0]
const creator = feed.dc?.creators?.[0]
const coverage = feed.dc?.coverage?.[0]
```

#### Migration Steps
1. Replace singular fields with plural equivalents (e.g., `dc.title` → `dc.titles?.[0]`)
2. Fields that kept their name (`coverage`, `rights`) are now arrays: `dc.coverage` → `dc.coverage?.[0]`

### Dublin Core Terms Namespace: Singular Fields Removed

Deprecated singular fields have been removed to align with the [Dublin Core Terms specification](https://www.dublincore.org/specifications/dublin-core/dcmi-terms/) where all elements are repeatable:

- `title` → `titles`
- `creator` → `creators`
- `subject` → `subjects`
- `description` → `descriptions`
- `publisher` → `publishers`
- `contributor` → `contributors`
- `date` → `dates`
- `type` → `types`
- `format` → `formats`
- `identifier` → `identifiers`
- `source` → `sources`
- `language` → `languages`
- `relation` → `relations`
- `abstract` → `abstracts`
- `audience` → `audiences`
- `alternative` → `alternatives`
- `educationLevel` → `educationLevels`
- `extent` → `extents`
- `hasFormat` → `hasFormats`
- `hasPart` → `hasParts`
- `hasVersion` → `hasVersions`
- `instructionalMethod` → `instructionalMethods`
- `license` → `licenses`
- `mediator` → `mediators`
- `medium` → `mediums`
- `provenance` → `provenances`
- `rightsHolder` → `rightsHolders`
- `spatial` → `spatials`
- `temporal` → `temporals`
- `accrualMethod` → `accrualMethods`
- `accrualPeriodicity` → `accrualPeriodicities`
- `accrualPolicy` → `accrualPolicies`
- `bibliographicCitation` → `bibliographicCitations`
- Plus 21 fields that kept their name but are now arrays (e.g., `created`, `modified`, `issued`, `valid`)

#### Before (2.x)
```typescript
const feed = parseRssFeed(xml)
const title = feed.dcterms?.title
const creator = feed.dcterms?.creator
const created = feed.dcterms?.created
```

#### After (3.x)
```typescript
const feed = parseRssFeed(xml)
const title = feed.dcterms?.titles?.[0]
const creator = feed.dcterms?.creators?.[0]
const created = feed.dcterms?.created?.[0]
```

#### Migration Steps
1. Replace singular fields with plural equivalents (e.g., `dcterms.title` → `dcterms.titles?.[0]`)
2. Fields that kept their name (e.g., `created`, `modified`) are now arrays: `dcterms.created` → `dcterms.created?.[0]`

## New Features

### Improved Error Handling

Feedsmith now throws dedicated error types for different failure scenarios:

- `DetectError` — thrown when input doesn't match the expected feed format
- `MalformedError` — thrown when content is malformed (e.g., invalid XML)
- `ParseError` — thrown when content parsed but produced an invalid result
- `GenerateError` — thrown when feed generation fails due to invalid input

See [Parsing Errors](/parsing/errors) and [Generating Errors](/generating/errors) for more details.

### Namespace Type Exports

All namespace types are now exported directly from the main package:

```typescript
import type { ItunesNs, DcNs, MediaNs, PodcastNs } from 'feedsmith'

const category: ItunesNs.Category = {
  text: 'Technology'
}

const transcript: PodcastNs.Transcript = {
  url: 'https://example.com/transcript.srt',
  type: 'application/srt'
}
```

See [Working with TypeScript](/reference/typescript#importing-namespace-types) for the more information and usage examples.

### Utility Type Exports

Common utility types `DateLike` and `XmlStylesheet` are now exported from the main package:

```typescript
import type { RssFeed, DateLike, XmlStylesheet } from 'feedsmith'

type RssMetadata = Omit<RssFeed.Feed<DateLike>, 'items'>

const stylesheet: XmlStylesheet = {
  type: 'text/xsl',
  href: '/feed.xsl',
}
```

### Format Type Namespaces Renamed

The four format-level type namespaces have been renamed to align with their parse function names:

| Before (2.x) | After (3.x) |
|---|---|
| `Rss` | `RssFeed` |
| `Atom` | `AtomFeed` |
| `Json` | `JsonFeed` |
| `Rdf` | `RdfFeed` |

```typescript
// Before (2.x)
import type { Rss, Atom } from 'feedsmith/types'
const feed: Rss.Feed<string> = parseRssFeed(xml)
const entry: Atom.Entry<string> = entries[0]

// After (3.x)
import type { RssFeed, AtomFeed } from 'feedsmith'
const feed: RssFeed.Feed<string> = parseRssFeed(xml)
const entry: AtomFeed.Entry<string> = entries[0]
```

Nested type access works identically: `RssFeed.Item`, `AtomFeed.Link`, `JsonFeed.Author`, `RdfFeed.Image`, etc. The shape of each namespace is unchanged — only the outer name is different.

The previous names (`Rss`, `Atom`, `Json`, `Rdf`) remain available as deprecated aliases and will be removed in 4.x.

### `parseFeed` Return Type Now Exported as `AnyFeed`

The universal `parseFeed` function now has a publicly exported return type, `AnyFeed`, so you can annotate the result directly:

```typescript
import { parseFeed, type AnyFeed } from 'feedsmith'

const result: AnyFeed = parseFeed(content)
const { format, feed } = result
```

The function itself, its options, and its return shape are unchanged.

### Custom Date Parsing

Parse functions now accept a `parseDateFn` option to convert date strings into any format. All date fields across feeds, items, and namespaces are passed through the provided function. See [Parsing Dates](/parsing/dates) for details and examples.

```typescript
import { parseRssFeed } from 'feedsmith'

const feed = parseRssFeed(xml, {
  parseDateFn: (raw) => new Date(raw),
})

feed.pubDate // Date
```

### XML Namespace Support

RSS, Atom, and RDF feeds now support the [XML namespace](/reference/namespaces/xml) (`xml:*` attributes). The `xml` property is available on both feed and item levels, providing access to `xml:lang`, `xml:base`, `xml:space`, and `xml:id` attributes.
