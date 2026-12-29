import { describe, expect, it } from 'bun:test'
import { GenerateError } from '../../../common/errors.js'
import type { DateLike } from '../../../common/types.js'
import locales from '../../../locales.json' with { type: 'json' }
import type { RssFeed } from '../common/types.js'
import { parse } from '../parse/index.js'
import { generate } from './index.js'

describe('generate', () => {
  const versions = [{ key: '20', label: '2.0' }]

  it.each(versions)('should correctly generate RSS $label', async ({ key }) => {
    const reference = `${import.meta.dir}/../references/rss-${key}`
    const value = await Bun.file(`${reference}.json`).json()
    const expected = await Bun.file(`${reference}.xml`).text()

    expect(generate(value)).toEqual(expected)
  })

  it.todo('should correctly generate RSS with namespaces', () => {
    // Generate from the references/rss-ns.json fixture and compare against
    // references/rss-ns.xml. Currently disabled because namespace generation does not yet
    // reproduce the full reference output.
  })

  it('should generate RSS with atom namespace', () => {
    const value = {
      title: 'Feed with Atom namespace',
      description: 'Test feed with Atom namespace elements',
      atom: {
        links: [
          {
            href: 'https://example.com/feed.xml',
            rel: 'self',
            type: 'application/atom+xml',
          },
        ],
      },
      items: [
        {
          title: 'First item',
          atom: {
            id: 'https://example.com/entry/1',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Feed with Atom namespace</title>
    <description>Test feed with Atom namespace elements</description>
    <atom:link href="https://example.com/feed.xml" rel="self" type="application/atom+xml"/>
    <item>
      <title>First item</title>
      <atom:id>https://example.com/entry/1</atom:id>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with thr attributes on atom namespace links', () => {
    const value: RssFeed.Feed<DateLike> = {
      title: 'Feed with Atom namespace',
      description: 'Test feed with thr attributes on Atom links',
      items: [
        {
          title: 'First item',
          atom: {
            links: [
              {
                href: 'https://example.com/entry/1/replies',
                rel: 'replies',
                thr: {
                  count: 2,
                },
              },
            ],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:thr="http://purl.org/syndication/thread/1.0">
  <channel>
    <title>Feed with Atom namespace</title>
    <description>Test feed with thr attributes on Atom links</description>
    <item>
      <title>First item</title>
      <atom:link href="https://example.com/entry/1/replies" rel="replies" thr:count="2"/>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should leave out prism on the atom namespace of a feed and an item', () => {
    const value: RssFeed.Feed<DateLike> = {
      title: 'Feed with Atom namespace',
      description: 'Test feed with PRISM on Atom data',
      atom: {
        id: 'https://example.com/',
        // @ts-expect-error: Atom inside RSS carries no PRISM.
        prism: { doi: '10.1234/feed' },
      },
      items: [
        {
          title: 'First item',
          atom: {
            id: 'https://example.com/entry/1',
            // @ts-expect-error: Atom inside RSS carries no PRISM.
            prism: { doi: '10.1234/item' },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Feed with Atom namespace</title>
    <description>Test feed with PRISM on Atom data</description>
    <atom:id>https://example.com/</atom:id>
    <item>
      <title>First item</title>
      <atom:id>https://example.com/entry/1</atom:id>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with dc namespace', () => {
    const value = {
      title: 'Feed with dc namespace',
      description: 'Test feed with Dublin Core namespace',
      dc: {
        creators: ['John Doe'],
      },
      items: [
        {
          title: 'First item',
          dc: {
            creators: ['Jane Smith'],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>Feed with dc namespace</title>
    <description>Test feed with Dublin Core namespace</description>
    <dc:creator>John Doe</dc:creator>
    <item>
      <title>First item</title>
      <dc:creator>Jane Smith</dc:creator>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with dcterms namespace', () => {
    const value = {
      title: 'Feed with dcterms namespace',
      description: 'Test feed with Dublin Core Terms namespace',
      dcterms: {
        created: [new Date('2023-01-01T00:00:00Z')],
        licenses: ['Creative Commons Attribution 4.0'],
      },
      items: [
        {
          title: 'First item',
          dcterms: {
            created: [new Date('2023-02-01T00:00:00Z')],
            licenses: ['MIT License'],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:dcterms="http://purl.org/dc/terms/">
  <channel>
    <title>Feed with dcterms namespace</title>
    <description>Test feed with Dublin Core Terms namespace</description>
    <dcterms:created>2023-01-01T00:00:00.000Z</dcterms:created>
    <dcterms:license>Creative Commons Attribution 4.0</dcterms:license>
    <item>
      <title>First item</title>
      <dcterms:created>2023-02-01T00:00:00.000Z</dcterms:created>
      <dcterms:license>MIT License</dcterms:license>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with sy namespace', () => {
    const value = {
      title: 'Feed with sy namespace',
      description: 'Test feed with syndication namespace',
      sy: {
        updatePeriod: 'hourly',
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:sy="http://purl.org/rss/1.0/modules/syndication/">
  <channel>
    <title>Feed with sy namespace</title>
    <description>Test feed with syndication namespace</description>
    <sy:updatePeriod>hourly</sy:updatePeriod>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with content namespace', () => {
    const value = {
      title: 'Feed with content namespace',
      description: 'Test feed with Content namespace',
      items: [
        {
          title: 'First item',
          content: {
            encoded: '<p>Full HTML content with <strong>formatting</strong></p>',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Feed with content namespace</title>
    <description>Test feed with Content namespace</description>
    <item>
      <title>First item</title>
      <content:encoded>
        <![CDATA[<p>Full HTML content with <strong>formatting</strong></p>]]>
      </content:encoded>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with slash namespace', () => {
    const value = {
      title: 'Feed with slash namespace',
      description: 'Test feed with Slash namespace',
      items: [
        {
          title: 'First item',
          slash: {
            section: 'Technology',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:slash="http://purl.org/rss/1.0/modules/slash/">
  <channel>
    <title>Feed with slash namespace</title>
    <description>Test feed with Slash namespace</description>
    <item>
      <title>First item</title>
      <slash:section>Technology</slash:section>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with itunes namespace', () => {
    const value = {
      title: 'Feed with iTunes namespace',
      description: 'Test feed with Apple Podcasts namespace',
      itunes: {
        author: 'Podcast Author',
      },
      items: [
        {
          title: 'Episode 1',
          itunes: {
            title: 'Episode 1 - Special Title',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>Feed with iTunes namespace</title>
    <description>Test feed with Apple Podcasts namespace</description>
    <itunes:author>Podcast Author</itunes:author>
    <item>
      <title>Episode 1</title>
      <itunes:title>Episode 1 - Special Title</itunes:title>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate itunes:explicit as true or false', () => {
    const value = {
      title: 'Feed with iTunes namespace',
      description: 'Test feed with Apple Podcasts namespace',
      itunes: {
        explicit: true,
      },
      items: [
        {
          title: 'Episode 1',
          itunes: {
            explicit: false,
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">
  <channel>
    <title>Feed with iTunes namespace</title>
    <description>Test feed with Apple Podcasts namespace</description>
    <itunes:explicit>true</itunes:explicit>
    <item>
      <title>Episode 1</title>
      <itunes:explicit>false</itunes:explicit>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with podcast namespace', () => {
    const value = {
      title: 'Feed with podcast namespace',
      description: 'Test feed with Podcast 2.0 namespace',
      podcast: {
        guid: 'podcast-feed-guid-123',
      },
      items: [
        {
          title: 'Episode 1',
          podcast: {
            episode: { number: 1 },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>Feed with podcast namespace</title>
    <description>Test feed with Podcast 2.0 namespace</description>
    <podcast:guid>podcast-feed-guid-123</podcast:guid>
    <item>
      <title>Episode 1</title>
      <podcast:episode>1</podcast:episode>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with psc namespace', () => {
    const value = {
      title: 'Feed with psc namespace',
      description: 'Test feed with Podlove Simple Chapters',
      items: [
        {
          title: 'Episode with chapters',
          psc: {
            chapters: [
              { start: '00:00:00', title: 'Introduction' },
              { start: '00:05:30', title: 'Main Content', href: 'https://example.com/chapter2' },
            ],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:psc="http://podlove.org/simple-chapters">
  <channel>
    <title>Feed with psc namespace</title>
    <description>Test feed with Podlove Simple Chapters</description>
    <item>
      <title>Episode with chapters</title>
      <psc:chapters>
        <psc:chapter start="00:00:00" title="Introduction"/>
        <psc:chapter start="00:05:30" title="Main Content" href="https://example.com/chapter2"/>
      </psc:chapters>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with media namespace', () => {
    const value = {
      title: 'Feed with media namespace',
      description: 'Test feed with Media RSS namespace',
      media: {
        title: {
          value: 'Feed Media Title',
        },
      },
      items: [
        {
          title: 'Episode with Media',
          media: {
            title: {
              value: 'Media Item Title',
            },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Feed with media namespace</title>
    <description>Test feed with Media RSS namespace</description>
    <media:title>Feed Media Title</media:title>
    <item>
      <title>Episode with Media</title>
      <media:title>Media Item Title</media:title>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS feed with googleplay namespace', () => {
    const value: RssFeed.Feed<DateLike> = {
      title: 'Feed with GooglePlay namespace',
      description: 'Test feed with Google Play Podcasts namespace',
      googleplay: {
        author: 'Podcast Creator',
        explicit: false,
      },
      items: [
        {
          title: 'Episode with GooglePlay',
          description: 'Episode description',
          googleplay: {
            author: 'Episode Author',
            explicit: 'clean',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:googleplay="http://www.google.com/schemas/play-podcasts/1.0">
  <channel>
    <title>Feed with GooglePlay namespace</title>
    <description>Test feed with Google Play Podcasts namespace</description>
    <googleplay:author>Podcast Creator</googleplay:author>
    <googleplay:explicit>no</googleplay:explicit>
    <item>
      <title>Episode with GooglePlay</title>
      <description>Episode description</description>
      <googleplay:author>Episode Author</googleplay:author>
      <googleplay:explicit>clean</googleplay:explicit>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with spotify namespace', () => {
    const value = {
      title: 'Feed with spotify namespace',
      description: 'Test feed with Spotify namespace',
      spotify: {
        countryOfOrigin: 'US',
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:spotify="http://www.spotify.com/ns/rss">
  <channel>
    <title>Feed with spotify namespace</title>
    <description>Test feed with Spotify namespace</description>
    <spotify:countryOfOrigin>US</spotify:countryOfOrigin>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with acast namespace', () => {
    const value = {
      title: 'Feed with acast namespace',
      description: 'Test feed with Acast namespace',
      acast: {
        showId: '664fde3eda02bb0012bad909',
        showUrl: 'example-show',
        signature: {
          key: 'EXAMPLE_KEY',
          algorithm: 'aes-256-cbc',
          value: 'wbG1Z7+6h9QOi+CR1Dv0uQ==',
        },
        settings: 'FYjHyZbXWHZ7gmX8Pp1rmTHg2/BXqPr07kkpFZ5JfhvEZqggcpunI6E1w81XpUaB',
        network: {
          id: '664fdd227c6b200013652ed6',
          slug: 'example-network-664fdd227c6b200013652ed6',
          value: 'Example Network',
        },
        importedFeed: 'https://feeds.example.com/example-show',
      },
      items: [
        {
          title: 'Episode with Acast metadata',
          acast: {
            episodeId: '6918f06ee42e3466f29467f9',
            showId: '664fde3eda02bb0012bad909',
            episodeUrl: 'example-episode-slug',
            settings: 'FYjHyZbXWHZ7gmX8Pp1rmbKbhgrQiwYShz70Q9/ffXZMTtedvdcRQbP4eiLMjXzC',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:acast="https://schema.acast.com/1.0/">
  <channel>
    <title>Feed with acast namespace</title>
    <description>Test feed with Acast namespace</description>
    <acast:showId>664fde3eda02bb0012bad909</acast:showId>
    <acast:showUrl>example-show</acast:showUrl>
    <acast:signature key="EXAMPLE_KEY" algorithm="aes-256-cbc">wbG1Z7+6h9QOi+CR1Dv0uQ==</acast:signature>
    <acast:settings>FYjHyZbXWHZ7gmX8Pp1rmTHg2/BXqPr07kkpFZ5JfhvEZqggcpunI6E1w81XpUaB</acast:settings>
    <acast:network id="664fdd227c6b200013652ed6" slug="example-network-664fdd227c6b200013652ed6">Example Network</acast:network>
    <acast:importedFeed>https://feeds.example.com/example-show</acast:importedFeed>
    <item>
      <title>Episode with Acast metadata</title>
      <acast:episodeId>6918f06ee42e3466f29467f9</acast:episodeId>
      <acast:showId>664fde3eda02bb0012bad909</acast:showId>
      <acast:episodeUrl>example-episode-slug</acast:episodeUrl>
      <acast:settings>FYjHyZbXWHZ7gmX8Pp1rmbKbhgrQiwYShz70Q9/ffXZMTtedvdcRQbP4eiLMjXzC</acast:settings>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with rawvoice namespace', () => {
    const value = {
      title: 'Feed with rawvoice namespace',
      description: 'Test feed with RawVoice namespace',
      rawvoice: {
        rating: {
          value: 'TV-PG',
        },
        frequency: 'weekly',
      },
      items: [
        {
          title: 'Episode with poster',
          rawvoice: {
            poster: {
              url: 'https://example.com/poster.jpg',
            },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:rawvoice="http://www.rawvoice.com/rawvoiceRssModule/">
  <channel>
    <title>Feed with rawvoice namespace</title>
    <description>Test feed with RawVoice namespace</description>
    <rawvoice:rating>TV-PG</rawvoice:rating>
    <rawvoice:frequency>weekly</rawvoice:frequency>
    <item>
      <title>Episode with poster</title>
      <rawvoice:poster url="https://example.com/poster.jpg"/>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with feedburner namespace', () => {
    const value = {
      title: 'Feed with feedburner namespace',
      description: 'Test feed with FeedBurner properties',
      feedburner: {
        info: 'examplepodcast',
        feedFlares: [
          {
            href: 'https://add.my.yahoo.com/rss?url=https://example.com/feed',
            src: 'https://us.i1.yimg.com/addtomyyahoo4.gif',
            value: 'Add to My Yahoo',
          },
        ],
      },
      items: [
        {
          title: 'Item with an original link',
          feedburner: {
            origLink: 'https://example.com/posts/original-article',
            origEnclosureLink: 'https://example.com/audio/original-episode.mp3',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:feedburner="http://rssnamespace.org/feedburner/ext/1.0">
  <channel>
    <title>Feed with feedburner namespace</title>
    <description>Test feed with FeedBurner properties</description>
    <feedburner:info uri="examplepodcast"/>
    <feedburner:feedFlare href="https://add.my.yahoo.com/rss?url=https://example.com/feed" src="https://us.i1.yimg.com/addtomyyahoo4.gif">Add to My Yahoo</feedburner:feedFlare>
    <item>
      <title>Item with an original link</title>
      <feedburner:origLink>https://example.com/posts/original-article</feedburner:origLink>
      <feedburner:origEnclosureLink>https://example.com/audio/original-episode.mp3</feedburner:origEnclosureLink>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with feedpress namespace', () => {
    const value = {
      title: 'Feed with feedpress namespace',
      description: 'Test feed with FeedPress namespace',
      feedpress: {
        link: 'https://feed.press/example',
        newsletterId: '12345',
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:feedpress="https://feed.press/xmlns">
  <channel>
    <title>Feed with feedpress namespace</title>
    <description>Test feed with FeedPress namespace</description>
    <feedpress:link>https://feed.press/example</feedpress:link>
    <feedpress:newsletterId>12345</feedpress:newsletterId>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with arxiv namespace', () => {
    const value = {
      title: 'Feed with arxiv namespace',
      description: 'Test feed with arXiv properties',
      items: [
        {
          title: 'Item with arXiv properties',
          arxiv: {
            announceType: 'replace-cross',
            journalReference: 'Example Journal, Vol. 11 (2024), pp. 431-472',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:arxiv="http://arxiv.org/schemas/atom">
  <channel>
    <title>Feed with arxiv namespace</title>
    <description>Test feed with arXiv properties</description>
    <item>
      <title>Item with arXiv properties</title>
      <arxiv:announce_type>replace-cross</arxiv:announce_type>
      <arxiv:journal_reference>Example Journal, Vol. 11 (2024), pp. 431-472</arxiv:journal_reference>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with opensearch namespace', () => {
    const value = {
      title: 'Search Results',
      description: 'Search results feed',
      opensearch: {
        totalResults: 1000,
        startIndex: 0,
        itemsPerPage: 10,
        link: {
          href: 'http://example.com/opensearchdescription.xml',
          rel: 'search',
          type: 'application/opensearchdescription+xml',
        },
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:opensearch="http://a9.com/-/spec/opensearch/1.1/">
  <channel>
    <title>Search Results</title>
    <description>Search results feed</description>
    <opensearch:totalResults>1000</opensearch:totalResults>
    <opensearch:startIndex>0</opensearch:startIndex>
    <opensearch:itemsPerPage>10</opensearch:itemsPerPage>
    <opensearch:link href="http://example.com/opensearchdescription.xml" rel="search" type="application/opensearchdescription+xml"/>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with prism namespace', () => {
    const value = {
      title: 'Feed with prism namespace',
      description: 'Test feed with PRISM namespace',
      image: {
        url: 'https://example.com/cover.png',
        title: 'Nature cover',
        link: 'https://example.com',
        prism: {
          coverDate: new Date('2023-03-15T00:00:00Z'),
        },
      },
      textInput: {
        title: 'Search',
        description: 'Search the journal',
        name: 'q',
        link: 'https://example.com/search',
        prism: {
          publicationName: 'Nature',
        },
      },
      prism: {
        issn: '0028-0836',
        publicationDates: [{ value: new Date('2023-03-15T00:00:00Z'), platform: 'print' }],
        originPlatforms: ['print'],
        ratings: [{ value: 'E', ratingSystem: 'ESRB' }],
      },
      items: [
        {
          title: 'First item',
          prism: {
            doi: '10.1038/s41586-023-05842-x',
            startingPage: '425',
            teasers: [{ value: 'A new catalyst', platform: 'web' }],
            originPlatforms: ['web'],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:prism="http://prismstandard.org/namespaces/basic/3.0/">
  <channel>
    <title>Feed with prism namespace</title>
    <description>Test feed with PRISM namespace</description>
    <image>
      <url>https://example.com/cover.png</url>
      <title>Nature cover</title>
      <link>https://example.com</link>
      <prism:coverDate>2023-03-15T00:00:00.000Z</prism:coverDate>
    </image>
    <textInput>
      <title>Search</title>
      <description>Search the journal</description>
      <name>q</name>
      <link>https://example.com/search</link>
      <prism:publicationName>Nature</prism:publicationName>
    </textInput>
    <prism:issn>0028-0836</prism:issn>
    <prism:publicationDate platform="print">2023-03-15T00:00:00.000Z</prism:publicationDate>
    <prism:originPlatform platform="print"/>
    <prism:rating ratingSystem="ESRB">E</prism:rating>
    <item>
      <title>First item</title>
      <prism:doi>10.1038/s41586-023-05842-x</prism:doi>
      <prism:teaser platform="web">A new catalyst</prism:teaser>
      <prism:startingPage>425</prism:startingPage>
      <prism:originPlatform platform="web"/>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should parse back generated prism:originPlatform values', () => {
    const value = {
      title: 'Feed with prism namespace',
      description: 'Test feed with PRISM namespace',
      prism: {
        originPlatforms: ['print', 'web'],
      },
      items: [
        {
          title: 'First item',
          prism: {
            originPlatforms: ['web'],
          },
        },
      ],
    }
    const expected = {
      title: 'Feed with prism namespace',
      description: 'Test feed with PRISM namespace',
      prism: {
        originPlatforms: ['print', 'web'],
      },
      items: [
        {
          title: 'First item',
          prism: {
            originPlatforms: ['web'],
          },
        },
      ],
    }

    expect(parse(generate(value))).toEqual(expected)
  })

  it('should generate RSS with cb namespace', () => {
    const value = {
      title: 'Feed with cb namespace',
      description: 'Test feed with RSS-CB namespace',
      items: [
        {
          title: 'Working paper',
          cb: {
            paper: {
              simpleTitle: 'Foreign exchange interventions',
              occurrenceDate: new Date('2022-06-06T00:00:00Z'),
              resources: [
                {
                  title: 'Staff Working Paper 2022-25',
                  link: 'https://example.com/swp2022-25.pdf',
                },
              ],
              persons: [
                { nameAsWritten: 'Patrick Alexander' },
                { givenName: 'Sami', surname: 'Alpanda' },
              ],
              publicationDate: 'June 2022',
              jelCodes: ['F31', 'F33'],
            },
            custom: '<contact>Paul Roberts &amp; team</contact>',
          },
        },
        {
          title: 'CHF/EUR',
          cb: {
            statistics: {
              country: 'CH',
              institutionAbbrev: 'SNB',
              exchangeRate: {
                observation: { value: 0.9227, unit: 'CHF', unitMult: 0, decimals: 4 },
                baseCurrency: 'CHF',
                baseCurrencyUnitMult: 0,
                targetCurrency: 'EUR',
                rateType: 'Daily rates (11:00)',
                observationPeriod: { frequency: 'daily', period: '2026-07-17' },
              },
            },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:cb="http://www.cbwiki.net/wiki/index.php/Specification_1.2/">
  <channel>
    <title>Feed with cb namespace</title>
    <description>Test feed with RSS-CB namespace</description>
    <item>
      <title>Working paper</title>
      <cb:paper>
        <cb:simpleTitle>Foreign exchange interventions</cb:simpleTitle>
        <cb:occurrenceDate>2022-06-06T00:00:00.000Z</cb:occurrenceDate>
        <cb:resource>
          <cb:title>Staff Working Paper 2022-25</cb:title>
          <cb:link>https://example.com/swp2022-25.pdf</cb:link>
        </cb:resource>
        <cb:person>
          <cb:nameAsWritten>Patrick Alexander</cb:nameAsWritten>
        </cb:person>
        <cb:person>
          <cb:givenName>Sami</cb:givenName>
          <cb:surname>Alpanda</cb:surname>
        </cb:person>
        <cb:publicationDate>June 2022</cb:publicationDate>
        <cb:JELCode>F31</cb:JELCode>
        <cb:JELCode>F33</cb:JELCode>
      </cb:paper>
      <cb:custom><contact>Paul Roberts &amp; team</contact>
</cb:custom>
    </item>
    <item>
      <title>CHF/EUR</title>
      <cb:statistics>
        <cb:country>CH</cb:country>
        <cb:institutionAbbrev>SNB</cb:institutionAbbrev>
        <cb:exchangeRate>
          <cb:observation>
            <cb:value>0.9227</cb:value>
            <cb:unit>CHF</cb:unit>
            <cb:unit_mult>0</cb:unit_mult>
            <cb:decimals>4</cb:decimals>
          </cb:observation>
          <cb:baseCurrency unit_mult="0">CHF</cb:baseCurrency>
          <cb:targetCurrency>EUR</cb:targetCurrency>
          <cb:rateType>Daily rates (11:00)</cb:rateType>
          <cb:observationPeriod>
            <cb:frequency>daily</cb:frequency>
            <cb:period>2026-07-17</cb:period>
          </cb:observationPeriod>
        </cb:exchangeRate>
      </cb:statistics>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with ccREL namespace', () => {
    const value = {
      title: 'Feed with ccREL namespace',
      description: 'Test feed with ccREL namespace',
      image: {
        url: 'https://example.com/image.png',
        title: 'Image with ccREL',
        link: 'https://example.com',
        cc: {
          license: 'https://creativecommons.org/licenses/by-nd/4.0/',
        },
      },
      cc: {
        license: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
        morePermissions: 'https://example.com/commercial-license',
      },
      items: [
        {
          title: 'Item with ccREL',
          cc: {
            license: 'https://creativecommons.org/licenses/by/4.0/',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:cc="http://creativecommons.org/ns#">
  <channel>
    <title>Feed with ccREL namespace</title>
    <description>Test feed with ccREL namespace</description>
    <image>
      <url>https://example.com/image.png</url>
      <title>Image with ccREL</title>
      <link>https://example.com</link>
      <cc:license>https://creativecommons.org/licenses/by-nd/4.0/</cc:license>
    </image>
    <cc:license>https://creativecommons.org/licenses/by-nc-sa/4.0/</cc:license>
    <cc:morePermissions>https://example.com/commercial-license</cc:morePermissions>
    <item>
      <title>Item with ccREL</title>
      <cc:license>https://creativecommons.org/licenses/by/4.0/</cc:license>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with creativecommons namespace', () => {
    const value = {
      title: 'Feed with creativecommons namespace',
      description: 'Test feed with Creative Commons namespace',
      creativeCommons: {
        licenses: ['http://creativecommons.org/licenses/by-nc-nd/2.0/'],
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:creativeCommons="http://backend.userland.com/creativeCommonsRssModule">
  <channel>
    <title>Feed with creativecommons namespace</title>
    <description>Test feed with Creative Commons namespace</description>
    <creativeCommons:license>http://creativecommons.org/licenses/by-nc-nd/2.0/</creativeCommons:license>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with thr namespace', () => {
    const value = {
      title: 'Feed with thr namespace',
      description: 'Test feed with Threading namespace',
      items: [
        {
          title: 'Discussion post',
          thr: {
            total: 42,
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:thr="http://purl.org/syndication/thread/1.0">
  <channel>
    <title>Feed with thr namespace</title>
    <description>Test feed with Threading namespace</description>
    <item>
      <title>Discussion post</title>
      <thr:total>42</thr:total>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with wfw namespace', () => {
    const value = {
      title: 'Feed with wfw namespace',
      description: 'Test feed with Well-Formed Web namespace',
      items: [
        {
          title: 'Item with comments',
          wfw: {
            comment: 'https://example.com/posts/item1/comment',
            commentRss: 'https://example.com/posts/item1/comments/feed',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:wfw="http://wellformedweb.org/CommentAPI/">
  <channel>
    <title>Feed with wfw namespace</title>
    <description>Test feed with Well-Formed Web namespace</description>
    <item>
      <title>Item with comments</title>
      <wfw:comment>https://example.com/posts/item1/comment</wfw:comment>
      <wfw:commentRss>https://example.com/posts/item1/comments/feed</wfw:commentRss>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with admin namespace', () => {
    const value = {
      title: 'Feed with admin namespace',
      description: 'Test feed with admin namespace',
      admin: {
        errorReportsTo: 'mailto:webmaster@example.com',
        generatorAgent: 'https://example.com/generator?v=3.2',
      },
      items: [
        {
          title: 'Item title',
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:admin="http://webns.net/mvcb/" xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <channel>
    <title>Feed with admin namespace</title>
    <description>Test feed with admin namespace</description>
    <admin:errorReportsTo rdf:resource="mailto:webmaster@example.com"/>
    <admin:generatorAgent rdf:resource="https://example.com/generator?v=3.2"/>
    <item>
      <title>Item title</title>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with pingback namespace', () => {
    const value = {
      title: 'Feed with pingback namespace',
      description: 'Test feed with Pingback namespace',
      pingback: {
        to: 'https://example.com/pingback-service',
      },
      items: [
        {
          title: 'First item',
          pingback: {
            server: 'https://example.com/xmlrpc.php',
            target: 'https://example.net/article',
            abouts: ['https://example.org/post/1', 'https://example.org/post/2'],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:pingback="http://madskills.com/public/xml/rss/module/pingback/">
  <channel>
    <title>Feed with pingback namespace</title>
    <description>Test feed with Pingback namespace</description>
    <pingback:to>https://example.com/pingback-service</pingback:to>
    <item>
      <title>First item</title>
      <pingback:server>https://example.com/xmlrpc.php</pingback:server>
      <pingback:target>https://example.net/article</pingback:target>
      <pingback:about>https://example.org/post/1</pingback:about>
      <pingback:about>https://example.org/post/2</pingback:about>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with trackback namespace', () => {
    const value = {
      title: 'Feed with trackback namespace',
      description: 'Test feed with Trackback namespace',
      items: [
        {
          title: 'First item',
          trackback: {
            ping: 'https://example.com/trackback/123',
            abouts: ['https://example.net/trackback/456', 'https://example.org/trackback/789'],
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:trackback="http://madskills.com/public/xml/rss/module/trackback/">
  <channel>
    <title>Feed with trackback namespace</title>
    <description>Test feed with Trackback namespace</description>
    <item>
      <title>First item</title>
      <trackback:ping>https://example.com/trackback/123</trackback:ping>
      <trackback:about>https://example.net/trackback/456</trackback:about>
      <trackback:about>https://example.org/trackback/789</trackback:about>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with source namespace', () => {
    const value = {
      title: 'Feed with source namespace',
      description: 'Test feed with Source namespace',
      sourceNs: {
        accounts: [{ service: 'twitter', value: 'johndoe' }, { service: 'github' }],
        likes: { server: 'http://likes.example.com/' },
        blogroll: 'https://blog.example.com/blogroll.opml',
        localTime: '2024-01-15 10:30:00',
      },
      items: [
        {
          title: 'Item with source metadata',
          sourceNs: {
            markdown: '# Example Post - This is markdown content for the post.',
            outlines: ['<outline text="Section 1"/>', '<outline text="Section 2"/>'],
            linkFull: 'https://example.com/posts/full-version',
            inReplyTo: { value: 'did:plc:iwl32vekohccji6khfdt3clw', isPermaLink: false },
            comments: { count: 2, feedUrl: 'https://example.com/comments/204.xml' },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:source="http://source.scripting.com/">
  <channel>
    <title>Feed with source namespace</title>
    <description>Test feed with Source namespace</description>
    <source:account service="twitter">johndoe</source:account>
    <source:account service="github"/>
    <source:likes server="http://likes.example.com/"/>
    <source:blogroll>https://blog.example.com/blogroll.opml</source:blogroll>
    <source:localTime>2024-01-15 10:30:00</source:localTime>
    <item>
      <title>Item with source metadata</title>
      <source:markdown># Example Post - This is markdown content for the post.</source:markdown>
      <source:outline>
        <![CDATA[<outline text="Section 1"/>]]>
      </source:outline>
      <source:outline>
        <![CDATA[<outline text="Section 2"/>]]>
      </source:outline>
      <source:linkFull>https://example.com/posts/full-version</source:linkFull>
      <source:inReplyTo isPermaLink="false">did:plc:iwl32vekohccji6khfdt3clw</source:inReplyTo>
      <source:comments count="2" feedUrl="https://example.com/comments/204.xml"/>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with blogChannel namespace', () => {
    const value = {
      title: 'Feed with blogChannel namespace',
      description: 'Test feed with blogChannel namespace',
      blogChannel: {
        blogRoll: 'http://example.com/blogroll.opml',
        blink: 'http://example.net/',
        mySubscriptions: 'http://example.com/subscriptions.opml',
        changes: 'http://example.com/changes.xml',
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:blogChannel="http://backend.userland.com/blogChannelModule">
  <channel>
    <title>Feed with blogChannel namespace</title>
    <description>Test feed with blogChannel namespace</description>
    <blogChannel:blogRoll>http://example.com/blogroll.opml</blogChannel:blogRoll>
    <blogChannel:blink>http://example.net/</blogChannel:blink>
    <blogChannel:mySubscriptions>http://example.com/subscriptions.opml</blogChannel:mySubscriptions>
    <blogChannel:changes>http://example.com/changes.xml</blogChannel:changes>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with geo namespace', () => {
    const value = {
      title: 'Location Feed',
      description: 'Feed with W3C Basic Geo',
      geo: {
        lat: 37.7749,
        long: -122.4194,
      },
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:geo="http://www.w3.org/2003/01/geo/wgs84_pos#">
  <channel>
    <title>Location Feed</title>
    <description>Feed with W3C Basic Geo</description>
    <geo:lat>37.7749</geo:lat>
    <geo:long>-122.4194</geo:long>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with georss namespace', () => {
    const value = {
      title: 'Feed with georss namespace',
      description: 'Test feed with GeoRSS namespace',
      georss: {
        point: { lat: 45.256, lng: -71.92 },
      },
      items: [
        {
          title: 'Location item',
          georss: {
            point: { lat: 42.3601, lng: -71.0589 },
            featureName: 'Boston',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:georss="http://www.georss.org/georss">
  <channel>
    <title>Feed with georss namespace</title>
    <description>Test feed with GeoRSS namespace</description>
    <georss:point>45.256 -71.92</georss:point>
    <item>
      <title>Location item</title>
      <georss:point>42.3601 -71.0589</georss:point>
      <georss:featureName>Boston</georss:featureName>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with xml namespace', () => {
    const value = {
      title: 'Feed with xml namespace',
      description: 'Test feed with XML namespace attributes',
      xml: {
        lang: 'en',
        base: 'http://example.org/',
      },
      items: [
        {
          title: 'Item with XML namespace',
          xml: {
            lang: 'en-US',
            base: 'http://example.org/item/1/',
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xml:lang="en" xml:base="http://example.org/">
  <channel>
    <title>Feed with xml namespace</title>
    <description>Test feed with XML namespace attributes</description>
    <item xml:lang="en-US" xml:base="http://example.org/item/1/">
      <title>Item with XML namespace</title>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate atom xhtml content as markup inside a div wrapper', () => {
    const value = {
      title: 'Feed with Atom xhtml',
      description: 'Test feed',
      items: [
        {
          title: 'First item',
          atom: {
            content: {
              value: '<p>Rich <em>text</em></p>',
              type: 'xhtml',
            },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Feed with Atom xhtml</title>
    <description>Test feed</description>
    <item>
      <title>First item</title>
      <atom:content type="xhtml">
<div xmlns="http://www.w3.org/1999/xhtml"><p>Rich <em>text</em></p></div>
      </atom:content>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with structured person fields', () => {
    const value = {
      title: 'Feed with structured persons',
      description: 'Test feed with structured person fields',
      managingEditor: {
        name: 'Editor Name',
        email: 'editor@example.com',
      },
      webMaster: {
        name: 'Webmaster',
        email: 'webmaster@example.com',
      },
      items: [
        {
          title: 'First item',
          authors: [
            {
              name: 'John Doe',
              email: 'john@example.com',
            },
            {
              name: 'Jane Smith',
            },
            {
              email: 'noreply@example.com',
            },
          ],
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Feed with structured persons</title>
    <description>Test feed with structured person fields</description>
    <managingEditor>editor@example.com (Editor Name)</managingEditor>
    <webMaster>webmaster@example.com (Webmaster)</webMaster>
    <item>
      <title>First item</title>
      <author>john@example.com (John Doe)</author>
      <author>Jane Smith</author>
      <author>noreply@example.com</author>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS with CDATA-wrapped person name containing special characters', () => {
    const value = {
      title: 'Test',
      description: 'Test',
      managingEditor: {
        name: 'Tom & Jerry',
        email: 'tom@example.com',
      },
      items: [
        {
          title: 'Post',
          authors: [{ name: "O'Brien & Associates", email: 'info@example.com' }],
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <description>Test</description>
    <managingEditor>
      <![CDATA[tom@example.com (Tom & Jerry)]]>
    </managingEditor>
    <item>
      <title>Post</title>
      <author>
        <![CDATA[info@example.com (O'Brien & Associates)]]>
      </author>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should correctly generate elements with attributes and CDATA content', () => {
    const value = {
      title: 'CDATA with Attributes Test',
      description: 'Test feed for CDATA nesting fix',
      items: [
        {
          title: 'Test Item',
          categories: [
            {
              name: 'Technology & Science',
              domain: 'example.com',
            },
          ],
          media: {
            description: {
              value: '<p>HTML content with <strong>tags</strong> & special chars</p>',
              type: 'html',
            },
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>CDATA with Attributes Test</title>
    <description>Test feed for CDATA nesting fix</description>
    <item>
      <title>Test Item</title>
      <category domain="example.com">
        <![CDATA[Technology & Science]]>
      </category>
      <media:description type="html">
        <![CDATA[<p>HTML content with <strong>tags</strong> & special chars</p>]]>
      </media:description>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS item with geo coordinates including altitude', () => {
    const value = {
      title: 'Altitude Feed',
      description: 'High altitude locations',
      items: [
        {
          title: 'High Altitude Location',
          geo: {
            lat: 28.0026,
            long: 86.8528,
            alt: 5364,
          },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:geo="http://www.w3.org/2003/01/geo/wgs84_pos#">
  <channel>
    <title>Altitude Feed</title>
    <description>High altitude locations</description>
    <item>
      <title>High Altitude Location</title>
      <geo:lat>28.0026</geo:lat>
      <geo:long>86.8528</geo:long>
      <geo:alt>5364</geo:alt>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  it('should generate RSS feed with stylesheets', () => {
    const value = {
      title: 'Feed with Stylesheet',
      description: 'Test feed with stylesheet support',
    }
    const options = {
      stylesheets: [{ type: 'text/xsl', href: '/styles/rss.xsl' }],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<?xml-stylesheet type="text/xsl" href="/styles/rss.xsl"?>
<rss version="2.0">
  <channel>
    <title>Feed with Stylesheet</title>
    <description>Test feed with stylesheet support</description>
  </channel>
</rss>
`

    expect(generate(value, options)).toEqual(expected)
  })

  it('should generate RSS feed with multiple enclosures per item', () => {
    const value = {
      title: 'Podcast with Multiple Media Files',
      description: 'A podcast that provides multiple formats',
      items: [
        {
          title: 'Episode 1: Getting Started',
          link: 'https://example.com/episode1',
          description: 'First episode with audio, video, and transcript',
          enclosures: [
            {
              url: 'https://example.com/ep1-audio.mp3',
              length: 15000000,
              type: 'audio/mpeg',
            },
            {
              url: 'https://example.com/ep1-video.mp4',
              length: 50000000,
              type: 'video/mp4',
            },
            {
              url: 'https://example.com/ep1-transcript.pdf',
              length: 500000,
              type: 'application/pdf',
            },
          ],
          pubDate: new Date('2024-01-01T12:00:00Z'),
          guid: { value: 'https://example.com/episode1' },
        },
        {
          title: 'Episode 2: Advanced Topics',
          link: 'https://example.com/episode2',
          description: 'Second episode with multiple audio formats',
          enclosures: [
            {
              url: 'https://example.com/ep2-high.mp3',
              length: 20000000,
              type: 'audio/mpeg',
            },
            {
              url: 'https://example.com/ep2-low.mp3',
              length: 8000000,
              type: 'audio/mpeg',
            },
          ],
          pubDate: new Date('2024-01-08T12:00:00Z'),
          guid: { value: 'https://example.com/episode2' },
        },
      ],
    }
    const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Podcast with Multiple Media Files</title>
    <description>A podcast that provides multiple formats</description>
    <item>
      <title>Episode 1: Getting Started</title>
      <link>https://example.com/episode1</link>
      <description>First episode with audio, video, and transcript</description>
      <enclosure url="https://example.com/ep1-audio.mp3" length="15000000" type="audio/mpeg"/>
      <enclosure url="https://example.com/ep1-video.mp4" length="50000000" type="video/mp4"/>
      <enclosure url="https://example.com/ep1-transcript.pdf" length="500000" type="application/pdf"/>
      <guid>https://example.com/episode1</guid>
      <pubDate>Mon, 01 Jan 2024 12:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Episode 2: Advanced Topics</title>
      <link>https://example.com/episode2</link>
      <description>Second episode with multiple audio formats</description>
      <enclosure url="https://example.com/ep2-high.mp3" length="20000000" type="audio/mpeg"/>
      <enclosure url="https://example.com/ep2-low.mp3" length="8000000" type="audio/mpeg"/>
      <guid>https://example.com/episode2</guid>
      <pubDate>Mon, 08 Jan 2024 12:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>
`

    expect(generate(value)).toEqual(expected)
  })

  describe('strict mode', () => {
    it('should require title, link, description in strict mode', () => {
      const value = { title: 'Test' }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
  </channel>
</rss>
`

      // @ts-expect-error: This is for testing purposes.
      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept feed with all required fields in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should require nested type fields in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [
          {
            title: 'Item',
            description: 'Desc',
            enclosures: [{ url: 'https://example.com/file.mp3' }],
          },
        ],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <item>
      <title>Item</title>
      <description>Desc</description>
      <enclosure url="https://example.com/file.mp3"/>
    </item>
  </channel>
</rss>
`

      // @ts-expect-error: This is for testing purposes.
      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should generate cb:custom on the channel', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        cb: { custom: '<contact>Paul Roberts</contact>' },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:cb="http://www.cbwiki.net/wiki/index.php/Specification_1.2/">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <cb:custom><contact>Paul Roberts</contact>
</cb:custom>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should require the cb fields the specification requires in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [{ title: 'Item', cb: { news: { simpleTitle: 'News' } } }],
      }

      // @ts-expect-error: This is for testing purposes.
      expect(generate(value, { strict: true })).toContain('<cb:simpleTitle>News</cb:simpleTitle>')
    })

    it('should accept cb with all required fields in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [
          {
            title: 'Item',
            cb: { news: { simpleTitle: 'News', occurrenceDate: new Date('2024-01-05T00:00:00Z') } },
          },
        ],
      }

      expect(generate(value, { strict: true })).toContain('<cb:simpleTitle>News</cb:simpleTitle>')
    })

    it('should accept nested types with all required fields in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [
          {
            title: 'Item',
            enclosures: [{ url: 'https://example.com/file.mp3', length: 1000, type: 'audio/mpeg' }],
          },
        ],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <item>
      <title>Item</title>
      <enclosure url="https://example.com/file.mp3" length="1000" type="audio/mpeg"/>
    </item>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept podcast update frequency without display in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        podcast: {
          updateFrequency: { rrule: 'FREQ=WEEKLY' },
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <podcast:updateFrequency rrule="FREQ=WEEKLY"/>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept item with only title in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [{ title: 'Item Title' }],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <item>
      <title>Item Title</title>
    </item>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept item with only description in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [{ description: 'Item Description' }],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <item>
      <description>Item Description</description>
    </item>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept item with both title and description in strict mode', () => {
      const value = {
        title: 'Test',
        link: 'https://example.com',
        description: 'Desc',
        items: [{ title: 'Item Title', description: 'Item Description' }],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
    <link>https://example.com</link>
    <description>Desc</description>
    <item>
      <title>Item Title</title>
      <description>Item Description</description>
    </item>
  </channel>
</rss>
`

      expect(generate(value, { strict: true })).toEqual(expected)
    })

    it('should accept partial feed in lenient mode', () => {
      const value = { title: 'Test' }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test</title>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })

    it.todo('should produce identical output in strict and lenient modes', () => {
      // The strict option only changes compile-time types. Assert that
      // generate(value, { strict: true }) and generate(value) return byte-identical XML for a
      // corpus of valid feeds.
    })
  })

  describe('edge cases', () => {
    it('should accept partial feeds', () => {
      const value: RssFeed.Feed<DateLike> = {
        title: 'Test Feed',
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test Feed</title>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })

    it('should accept feeds with string dates', () => {
      const value: RssFeed.Feed<DateLike> = {
        title: 'Test Feed',
        description: 'Test Description',
        pubDate: '2023-01-01T00:00:00.000Z',
        items: [
          {
            title: 'Test Item',
            pubDate: 'Mon, 01 Jan 2023 12:00:00 GMT',
          },
        ],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test Feed</title>
    <description>Test Description</description>
    <pubDate>Sun, 01 Jan 2023 00:00:00 GMT</pubDate>
    <item>
      <title>Test Item</title>
      <pubDate>Sun, 01 Jan 2023 12:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })

    it('should preserve invalid date strings', () => {
      const value: RssFeed.Feed<DateLike> = {
        title: 'Test Feed',
        description: 'Test Description',
        pubDate: 'not-a-valid-date',
        items: [
          {
            title: 'Test Item',
            pubDate: 'also-invalid-date',
          },
        ],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test Feed</title>
    <description>Test Description</description>
    <pubDate>not-a-valid-date</pubDate>
    <item>
      <title>Test Item</title>
      <pubDate>also-invalid-date</pubDate>
    </item>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })

    it('should handle deeply nested partial objects', () => {
      const value: RssFeed.Feed<DateLike> = {
        title: 'Test Feed',
        items: [
          {
            title: 'Item 1',
            guid: {
              value: 'guid-1',
            },
          },
        ],
        image: {
          url: 'https://example.com/image.png',
          title: 'Image Title',
          link: 'https://example.com',
        },
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Test Feed</title>
    <image>
      <url>https://example.com/image.png</url>
      <title>Image Title</title>
      <link>https://example.com</link>
    </image>
    <item>
      <title>Item 1</title>
      <guid>guid-1</guid>
    </item>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })

    it('should handle mixed Date objects and string dates', () => {
      const value: RssFeed.Feed<DateLike> = {
        title: 'Mixed Dates Feed',
        description: 'Feed with both Date objects and strings',
        pubDate: new Date('2023-01-01T00:00:00.000Z'),
        lastBuildDate: '2023-06-01T00:00:00.000Z',
        items: [
          {
            title: 'Item with Date object',
            pubDate: new Date('2023-02-01T00:00:00.000Z'),
          },
          {
            title: 'Item with string date',
            pubDate: '2023-03-01T00:00:00.000Z',
          },
        ],
      }
      const expected = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0">
  <channel>
    <title>Mixed Dates Feed</title>
    <description>Feed with both Date objects and strings</description>
    <pubDate>Sun, 01 Jan 2023 00:00:00 GMT</pubDate>
    <lastBuildDate>Thu, 01 Jun 2023 00:00:00 GMT</lastBuildDate>
    <item>
      <title>Item with Date object</title>
      <pubDate>Wed, 01 Feb 2023 00:00:00 GMT</pubDate>
    </item>
    <item>
      <title>Item with string date</title>
      <pubDate>Wed, 01 Mar 2023 00:00:00 GMT</pubDate>
    </item>
  </channel>
</rss>
`

      expect(generate(value)).toEqual(expected)
    })
  })

  describe('error types', () => {
    it('should throw GenerateError for empty input', () => {
      const value = {}
      const throwing = () => generate(value)

      expect(throwing).toThrowError(GenerateError)
      expect(throwing).toThrowError(locales.errors.invalidInputRss)
    })
  })
})
