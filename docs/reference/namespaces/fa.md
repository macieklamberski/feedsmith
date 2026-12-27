---
title: "Reference: Atom Metadata Expiration Namespace"
---

# Atom Metadata Expiration Namespace Reference

Extends Atom feeds with an expiry time or a maximum age for the content of a feed, an entry or an entry's source. `maxAge` is in milliseconds.

<table>
  <tbody>
    <tr>
      <th>Namespace URI</th>
      <td><code>http://purl.org/atompub/age/1.0</code></td>
    </tr>
    <tr>
      <th>Specification</th>
      <td><a href="https://www.ietf.org/archive/id/draft-snell-atompub-feed-expires-06.txt" target="_blank">Atom Metadata Expiration (Internet-Draft 06)</a></td>
    </tr>
    <tr>
      <th>Prefix</th>
      <td><code>&lt;fa:*&gt;</code></td>
    </tr>
    <tr>
      <th>Available in</th>
      <td><a href="/reference/feeds/atom">Atom</a></td>
    </tr>
    <tr>
      <th>Property</th>
      <td><code>fa</code></td>
    </tr>
  </tbody>
</table>

## Types

> [!INFO]
> For details on type parameters (`TDate`), see [TypeScript Reference](/reference/typescript#tdate).

<<< @/../src/namespaces/fa/common/types.ts#reference

## Related

- **[Parsing Namespaces](/parsing/namespaces)** - How namespace parsing works
