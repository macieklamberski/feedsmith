---
title: "Reference: Google Data Namespace"
---

# Google Data Namespace Reference

The Google Data namespace carries the contact, event and message elements of the Google Data APIs, and the author images that Blogger writes into its Atom feeds.

<table>
  <tbody>
    <tr>
      <th>Namespace URI</th>
      <td><code>http://schemas.google.com/g/2005</code></td>
    </tr>
    <tr>
      <th>Specification</th>
      <td><a href="https://developers.google.com/gdata/docs/2.0/elements" target="_blank">Google Data APIs: Common Elements</a> (unofficial in part, see below)</td>
    </tr>
    <tr>
      <th>Prefix</th>
      <td><code>&lt;gd:*&gt;</code></td>
    </tr>
    <tr>
      <th>Available in</th>
      <td><a href="/reference/feeds/atom">Atom</a></td>
    </tr>
    <tr>
      <th>Property</th>
      <td><code>gd</code></td>
    </tr>
  </tbody>
</table>

The `xml` field of `gd:extendedProperty` holds its child XML as a raw string. It is generated only when it is well-formed and uses no entity XML cannot resolve. When you write XML into it, declare every prefix it uses inside that XML.

`etag` holds the `gd:etag` attribute of the feed and of an entry, with its quotes. The [protocol reference](https://developers.google.com/gdata/docs/2.0/reference#ResourceVersioning) defines it.

## Unofficial Parts

These parts are not read from the reference:

- `gd:image`, read on `author` and `contributor` as `gd.image`. The reference does not document it, so its `src`, `rel`, `width` and `height` attributes come from the Blogger feeds that write it.
- The entry level of `gd:money`, `gd:resourceId` and `gd:recurrenceException`. The reference defines these elements but names no parent for them.

## Types

> [!INFO]
> For details on type parameters (`TDate`, `TStrict`) and `Requirable<T>` markers, see [TypeScript Reference](/reference/typescript#tdate).

In [strict mode](/generating/strict-mode), `startTime` and `endTime` of `gd:when` take a string as well as a `Date`, since an all-day event needs a date without a time.

<<< @/../src/namespaces/gd/common/types.ts#reference

## Related

- **[Atom Feed](/reference/feeds/atom)** - The format whose entries and feeds `gd:entryLink` and `gd:feedLink` embed
- **[Parsing Namespaces](/parsing/namespaces)** - How namespace parsing works
