---
title: "Reference: Google Play Podcast Namespace"
---

# Google Play Podcast Namespace Reference

The Google Play Podcast namespace provides podcast-specific metadata for feed and episode information optimized for Google Play's podcast platform, including author details, content descriptions, and content policies.

<table>
  <tbody>
    <tr>
      <th>Namespace URI</th>
      <td><code>http://www.google.com/schemas/play-podcasts/1.0</code></td>
    </tr>
    <tr>
      <th>Specification</th>
      <td>
        <a href="https://www.google.com/schemas/play-podcasts/1.0/play-podcasts.xsd" target="_blank">Google Play Podcasts XML Schema</a><br>
        <a href="https://web.archive.org/web/20201005215915/https://support.google.com/googleplay/podcasts/answer/6260341" target="_blank">Google Play Podcasts help</a> (Web Archive)<br>
        <a href="https://web.archive.org/web/20210926220857/https://support.google.com/podcast-publishers/answer/9889544" target="_blank">RSS Feed Guidelines for Google Podcasts</a> (Web Archive)
      </td>
    </tr>
    <tr>
      <th>Prefix</th>
      <td><code>&lt;googleplay:*&gt;</code></td>
    </tr>
    <tr>
      <th>Available in</th>
      <td>
        <a href="/reference/feeds/rss">RSS</a>,
        <a href="/reference/feeds/atom">Atom</a>
      </td>
    </tr>
    <tr>
      <th>Property</th>
      <td><code>googleplay</code></td>
    </tr>
  </tbody>
</table>

## Structure

> [!INFO]
> For details on type parameters (`TStrict`) and `Requirable<T>` markers, see [TypeScript Reference](/reference/typescript#tstrict).

<<< @/../src/namespaces/googleplay/common/types.ts#reference

## Related

- **[iTunes Namespace](/reference/namespaces/itunes)** - Apple Podcasts metadata
- **[Podcast Namespace](/reference/namespaces/podcast)** - Modern Podcasting 2.0 features
- **[Parsing Namespaces](/parsing/namespaces)** - How namespace parsing works