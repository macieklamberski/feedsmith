---
title: 'Feedsmith: Fast JavaScript Feed Parser and Generator'
---

# Feedsmith

Fast, all‑in‑one JavaScript feed parser and generator for RSS, Atom, RDF, and JSON Feed, with support for popular namespaces and OPML files.

Feedsmith's universal and format-specific parsers turn each feed into an object that mirrors its original structure and maps legacy elements to their modern equivalents, so you read an old feed the same way as a new one.

::: tip ANNOUNCEMENT
**Feedsmith 3.0 is out! 🎉** It comes with a range of improvements and some breaking changes. Check out the [migration guide](/migration/v2-to-v3) to see what's new and how to upgrade from 2.x.
:::

## Features

### Core

* **Comprehensive support**: Supports all major feed formats and namespaces.
* **Preserves structure**: Parsed feed object maintains the original feed structure making it easy to access the data.
* **Smart namespace handling**: Normalizes custom namespace prefixes to standard ones (e.g., `<custom:creator>` becomes `dc.creator`).
* **Parsing & generating**: Use one package for both parsing and generating feeds.

### Leniency

* **Normalizes legacy elements**: Upgrades feed elements to their modern equivalents so that you never need to worry about reading feeds in older formats.
* **CaSe INSENsiTive**: Handles fields and attributes in any case (lowercase, uppercase, mixed).
* **Namespace URI tolerance**: Accepts non-official namespace URIs (HTTPS variants, case variations, trailing slashes, whitespace).
* **Forgiving**: Gracefully handles malformed or incomplete feeds and extracts valid data. This makes it suitable for use with real-world feeds that may not strictly follow specifications.

### Performance

* **Ultrafast parsing**: One of the fastest JavaScript feed parsers ([see benchmarks](/benchmarks)).
* **Type-safe API**: Built with TypeScript from the ground up, it provides complete type definitions for every feed format and namespace.
* **Tree-shakable**: Only include the parts of the library you need, reducing bundle size.
* **Well-tested**: Comprehensive test suite with over 4000 tests and 99% code coverage.

### Compatibility

* Works in Node.js and modern browsers.
* Works with plain JavaScript, so you don't need TypeScript.

## Supported Formats

Feedsmith aims to fully support all major feed formats and namespaces in complete alignment with their specifications.

✅ Available
&nbsp;&nbsp;·&nbsp;&nbsp;
⌛️ Work in progress
&nbsp;&nbsp;·&nbsp;&nbsp;
📋 Planned

### Feeds

| Format | Versions | Parse | Generate |
|--------|----------|-------|----------|
| [RSS](/reference/feeds/rss) | 0.9x, 2.0 | ✅ | ✅ |
| [Atom](/reference/feeds/atom) | 0.3, 1.0 | ✅ | ✅ |
| [RDF](/reference/feeds/rdf) | 0.9, 1.0 | ✅ | 📋 |
| [JSON Feed](/reference/feeds/json-feed) | 1.0, 1.1 | ✅ | ✅ |

### Other

| Format | Versions | Parse | Generate |
|--------|----------|-------|----------|
| [OPML](/reference/opml) | 1.0, 2.0 | ✅ | ✅ |

### Feed Namespaces

| Name | Prefix | Supported in | Parse | Generate |
|------|---------|--------------|-------|----------|
| [Atom](/reference/namespaces/atom) | `<atom:*>` | RSS, RDF | ✅ | ✅ |
| [Dublin Core](/reference/namespaces/dc) | `<dc:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Dublin Core Terms](/reference/namespaces/dcterms) | `<dcterms:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Syndication](/reference/namespaces/sy) | `<sy:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Content](/reference/namespaces/content) | `<content:*>` | RSS, RDF | ✅ | ✅ |
| [Slash](/reference/namespaces/slash) | `<slash:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [iTunes](/reference/namespaces/itunes) | `<itunes:*>` | RSS, Atom | ✅ | ✅ |
| [Podcast Index](/reference/namespaces/podcast) | `<podcast:*>` | RSS | ✅ | ✅ |
| [Podlove Simple Chapters](/reference/namespaces/psc) | `<psc:*>` | RSS, Atom | ✅ | ✅ |
| [Media RSS](/reference/namespaces/media) | `<media:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Google Play Podcast](/reference/namespaces/googleplay) | `<googleplay:*>` | RSS, Atom | ✅ | ✅ |
| [Spotify](/reference/namespaces/spotify) | `<spotify:*>` | RSS | ✅ | ✅ |
| [Acast](/reference/namespaces/acast) | `<acast:*>` | RSS | ✅ | ✅ |
| [RawVoice](/reference/namespaces/rawvoice) | `<rawvoice:*>` | RSS | ✅ | ✅ |
| [FeedBurner](/reference/namespaces/feedburner) | `<feedburner:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [FeedPress](/reference/namespaces/feedpress) | `<feedpress:*>` | RSS | ✅ | ✅ |
| [arXiv](/reference/namespaces/arxiv) | `<arxiv:*>` | RSS, Atom | ✅ | ✅ |
| [OpenSearch](/reference/namespaces/opensearch) | `<opensearch:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [PRISM](/reference/namespaces/prism) | `<prism:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [ccREL](/reference/namespaces/cc) | `<cc:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Creative Commons](/reference/namespaces/creativecommons) | `<creativeCommons:*>` | RSS, Atom | ✅ | ✅ |
| [Atom Threading](/reference/namespaces/thr) | `<thr:*>` | RSS, Atom | ✅ | ✅ |
| [Annotation](/reference/namespaces/annotate) | `<annotate:*>` | RSS, RDF | ✅ | ✅ |
| [Atom Publishing Protocol](/reference/namespaces/app) | `<app:*>` | Atom | ✅ | ✅ |
| [Comment API](/reference/namespaces/wfw) | `<wfw:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Administrative](/reference/namespaces/admin) | `<admin:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Pingback](/reference/namespaces/pingback) | `<pingback:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Trackback](/reference/namespaces/trackback) | `<trackback:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [Source](/reference/namespaces/source) | `<source:*>` | RSS | ✅ | ✅ |
| [blogChannel](/reference/namespaces/blogchannel) | `<blogChannel:*>` | RSS | ✅ | ✅ |
| [Activity Streams](/reference/namespaces/activity) | `<activity:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [YouTube](/reference/namespaces/yt) | `<yt:*>` | Atom | ✅ | ✅ |
| [W3C Basic Geo](/reference/namespaces/geo) | `<geo:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [GeoRSS Simple](/reference/namespaces/georss) | `<georss:*>` | RSS, Atom, RDF | ✅ | ✅ |
| [RDF](/reference/namespaces/rdf) | `<rdf:*>` | RDF | ✅ | ✅ |
| [XML](/reference/namespaces/xml) | `<xml:*>` | RSS, Atom, RDF | ✅ | ✅ |

## Why Feedsmith?

Why should you use this library over the alternatives?

The key advantage of Feedsmith is that it preserves the original feed structure exactly as defined in each specific feed format.

Many alternative packages attempt to normalize data by:

* Merging distinct fields like `author`, `dc:creator`, and `creator` into a single property.
* Combining date fields such as `dc:date` and `pubDate` without preserving their sources.
* Handling multiple `<atom:link>` elements inconsistently, sometimes keeping only the first or last one or ignoring different `rel` attributes.
* Some libraries try to combine different feed formats into one universal structure.

While this approach can be useful for quick reading of feed data, it often results in a loss of information that may be crucial for certain applications, such as reading data from specific namespaces.
