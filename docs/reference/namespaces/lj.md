---
title: "Reference: LiveJournal Namespace"
---

# LiveJournal Namespace Reference

The LiveJournal namespace adds journal-specific metadata to RSS, Atom and RDF feeds: the journal's name, id and type on the channel, and the author's current mood and music, the entry's security level, the posting user and the reply count on each item. LiveJournal writes these elements in its journal feeds. Dreamwidth and Scribbld write them in their RSS feeds too.

LiveJournal's Atom feeds declare a different URI and write the journal and the poster as attributes, `<lj:journal userid username type/>` and `<lj:poster user userid/>`. Both forms parse into the same properties, and each format is generated in its own form.

<table>
  <tbody>
    <tr>
      <th>Namespace URI</th>
      <td>
        <code>http://www.livejournal.org/rss/lj/1.0/</code> (RSS),
        <code>https://www.livejournal.com</code> (Atom)
      </td>
    </tr>
    <tr>
      <th>Specification</th>
      <td><a href="https://web.archive.org/web/20070819070010/http://www.livejournal.org:80/rss/lj/1.0/" target="_blank">LiveJournal RSS Module 1.0</a> (Web Archive)</td>
    </tr>
    <tr>
      <th>Prefix</th>
      <td><code>&lt;lj:*&gt;</code></td>
    </tr>
    <tr>
      <th>Available in</th>
      <td>
        <a href="/reference/feeds/rss">RSS</a>,
        <a href="/reference/feeds/atom">Atom</a>,
        <a href="/reference/feeds/rdf">RDF</a>
      </td>
    </tr>
    <tr>
      <th>Property</th>
      <td><code>lj</code></td>
    </tr>
  </tbody>
</table>

The specification defines `lj:music` and `lj:mood`. The other elements and the Atom form are unofficial, inferred from live feeds:

- `lj:journal`, `lj:journalid` and `lj:journaltype`
- `lj:security`
- `lj:poster`, `lj:posterid`, `lj:posterurl` and `lj:posteruserpic`
- `lj:reply-count` and `lj:replycount`

## Types

<<< @/../src/namespaces/lj/common/types.ts#reference

## Related

- **[Parsing Namespaces](/parsing/namespaces)** - How namespace parsing works
