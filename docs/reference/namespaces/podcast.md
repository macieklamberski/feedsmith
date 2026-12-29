---
title: "Reference: Podcast Index Namespace"
---

# Podcast Index Namespace Reference

The Podcast Index namespace implements the Podcasting 2.0 specification, providing advanced features for modern podcasting including transcripts, chapters, value streaming, and enhanced metadata.

<table>
  <tbody>
    <tr>
      <th>Namespace URI</th>
      <td><code>https://podcastindex.org/namespace/1.0</code></td>
    </tr>
    <tr>
      <th>Specification</th>
      <td><a href="https://github.com/Podcastindex-org/podcast-namespace/blob/main/docs/1.0.md" target="_blank">Podcast Namespace 2.0</a></td>
    </tr>
    <tr>
      <th>Prefix</th>
      <td><code>&lt;podcast:*&gt;</code></td>
    </tr>
    <tr>
      <th>Available in</th>
      <td><a href="/reference/feeds/rss">RSS</a></td>
    </tr>
    <tr>
      <th>Property</th>
      <td><code>podcast</code></td>
    </tr>
  </tbody>
</table>

## Types

> [!INFO]
> For details on type parameters (`TDate`, `TStrict`, `TItem`) and `Requirable<T>` markers, see [TypeScript Reference](/reference/typescript#tdate).

<<< @/../src/namespaces/podcast/common/types.ts#reference

## Related

- **[iTunes Namespace](/reference/namespaces/itunes)** - Traditional podcast metadata
- **[Parsing Namespaces](/parsing/namespaces)** - How namespace parsing works
