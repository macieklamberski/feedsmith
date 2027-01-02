import { isPlainObject, isPresent, trimObject } from 'trousse'
import type { DateAny, Unreliable } from '../../../common/types.js'
import {
  detectNamespaces,
  parseArrayOf,
  parseBoolean,
  parseDate,
  parseNumber,
  parseSingular,
  parseSingularOf,
  parseString,
  retrieveText,
} from '../../../common/utils.js'
import {
  retrieveFeed as retrieveAcastFeed,
  retrieveItem as retrieveAcastItem,
} from '../../../namespaces/acast/parse/utils.js'
import { retrieveFeed as retrieveAdminFeed } from '../../../namespaces/admin/parse/utils.js'
import { retrieveItem as retrieveAnnotateItem } from '../../../namespaces/annotate/parse/utils.js'
import { retrieveEntry as retrieveArxivEntry } from '../../../namespaces/arxiv/parse/utils.js'
import {
  retrieveEntry as retrieveAtomEntry,
  retrieveFeed as retrieveAtomFeed,
} from '../../../namespaces/atom/parse/utils.js'
import { retrieveFeed as retrieveBlogChannelFeed } from '../../../namespaces/blogchannel/parse/utils.js'
import { retrieveItemOrFeed as retrieveCc } from '../../../namespaces/cc/parse/utils.js'
import { retrieveItem as retrieveContentItem } from '../../../namespaces/content/parse/utils.js'
import { retrieveItemOrFeed as retrieveCreativeCommonsItemOrFeed } from '../../../namespaces/creativecommons/parse/utils.js'
import { retrieveItemOrFeed as retrieveDcItemOrFeed } from '../../../namespaces/dc/parse/utils.js'
import { retrieveItemOrFeed as retrieveDcTermsItemOrFeed } from '../../../namespaces/dcterms/parse/utils.js'
import {
  retrieveFeed as retrieveFeedBurnerFeed,
  retrieveItem as retrieveFeedBurnerItem,
} from '../../../namespaces/feedburner/parse/utils.js'
import { retrieveFeed as retrieveFeedPressFeed } from '../../../namespaces/feedpress/parse/utils.js'
import { retrieveItemOrFeed as retrieveGeoItemOrFeed } from '../../../namespaces/geo/parse/utils.js'
import { retrieveItemOrFeed as retrieveGeoRssItemOrFeed } from '../../../namespaces/georss/parse/utils.js'
import {
  retrieveFeed as retrieveGooglePlayFeed,
  retrieveItem as retrieveGooglePlayItem,
} from '../../../namespaces/googleplay/parse/utils.js'
import {
  retrieveFeed as retrieveItunesFeed,
  retrieveItem as retrieveItunesItem,
} from '../../../namespaces/itunes/parse/utils.js'
import { retrieveItemOrFeed as retrieveMediaItemOrFeed } from '../../../namespaces/media/parse/utils.js'
import { retrieveFeed as retrieveOpenSearchFeed } from '../../../namespaces/opensearch/parse/utils.js'
import {
  retrieveFeed as retrievePingbackFeed,
  retrieveItem as retrievePingbackItem,
} from '../../../namespaces/pingback/parse/utils.js'
import {
  retrieveFeed as retrievePodcastFeed,
  retrieveItem as retrievePodcastItem,
} from '../../../namespaces/podcast/parse/utils.js'
import { retrieveItemOrFeed as retrievePrismItemOrFeed } from '../../../namespaces/prism/parse/utils.js'
import { retrieveItem as retrievePscItem } from '../../../namespaces/psc/parse/utils.js'
import {
  retrieveFeed as retrieveRawVoiceFeed,
  retrieveItem as retrieveRawVoiceItem,
} from '../../../namespaces/rawvoice/parse/utils.js'
import { retrieveItem as retrieveSlashItem } from '../../../namespaces/slash/parse/utils.js'
import {
  retrieveFeed as retrieveSourceFeed,
  retrieveItem as retrieveSourceItem,
} from '../../../namespaces/source/parse/utils.js'
import {
  retrieveFeed as retrieveSpotifyFeed,
  retrieveItem as retrieveSpotifyItem,
} from '../../../namespaces/spotify/parse/utils.js'
import { retrieveFeed as retrieveSyFeed } from '../../../namespaces/sy/parse/utils.js'
import { retrieveItem as retrieveThrItem } from '../../../namespaces/thr/parse/utils.js'
import { retrieveItem as retrieveTrackbackItem } from '../../../namespaces/trackback/parse/utils.js'
import { retrieveItem as retrieveWfwItem } from '../../../namespaces/wfw/parse/utils.js'
import { retrieveItemOrFeed as retrieveXmlItemOrFeed } from '../../../namespaces/xml/parse/utils.js'
import type { ParseUtilPartial, RssFeed } from '../common/types.js'
import { itemWrapperPaths } from './config.js'

// The run ahead of the required dot matches no dot: an open run there is quadratic on a long value.
const emailRegex = /^[^\s@()<>[\]]+@[^\s@()<>[\]][^\s@()<>[\].]*\.[^\s@()<>[\]]+$/
const urlRegex = /^(?:https?:\/\/|www\.)[^\s][^\s.]*\.[^\s]+$/
const mailtoRegex = /^mailto:/i
const hasBracketsRegex = /[<[(]/
const whitespaceRegex = /\s+/
// Anchored at the start: a regex anchored only at its end retries from every position.
const leadingSeparatorsRegex = /^[\s,\-|/:;]+/
const trailingSeparatorsRegex = /^([\s\S]*[^\s,\-|/:;])[\s,\-|/:;]*$/
const mailtoQueryRegex =
  /^(?<lines>[\s\S]*[\n\r\u2028\u2029])?(?<address>[^?\n\r\u2028\u2029]*)\?.*$/
const closingTagRegex = /<\/[a-z][a-z0-9]*\s*>/i
// A quoted attribute value may hold a `>`, so the attributes run to the last quote that ends the
// tag. A group repeated per value would overflow the regex stack of V8 on a tag of 9 MB.
const tagRegex = /<\/?[a-z][a-z0-9]*(?:[\s/](?:[^<]*["'][\s/]*|[^<>]*))?>/gi
// What Cloudflare puts in place of an email address.
const cloudflareAnchorRegex = /<a\s[^<>]*>\[email\sprotected\]<\/a>/g
const mailtoAnchorRegex = /<a\b[^<>]*\shref=["']?mailto:([^\s"'<>?]+)/i

export const stripMailto = (value: string): string => {
  const stripped = value.replace(mailtoRegex, '')

  if (stripped !== value && stripped.includes('?')) {
    return stripped.replace(mailtoQueryRegex, '$<lines>$<address>')
  }

  return stripped
}

const openBrackets = ['<', '(', '[']
const closeBrackets = ['>', ')', ']']

const closeBracketFor = (char: string) => {
  if (char === '<') {
    return '>'
  }

  if (char === '(') {
    return ')'
  }

  return ']'
}

const parseSimplePerson = (raw: string): RssFeed.Person | undefined => {
  const stripped = stripMailto(raw)

  if (urlRegex.test(stripped)) {
    return { link: stripped }
  }

  if (emailRegex.test(stripped)) {
    return { email: stripped }
  }
}

const parseUnbracketedPerson = (raw: string): RssFeed.Person | undefined => {
  // If no email/URL markers anywhere, the entire string is a name.
  if (!raw.includes('@') && !raw.includes('://') && !raw.includes('www.')) {
    return { name: raw }
  }

  const words = raw.split(whitespaceRegex)
  const nameParts: Array<string> = []
  let email: string | undefined
  let link: string | undefined

  for (const word of words) {
    const stripped = stripMailto(word)

    if (urlRegex.test(word) && !link) {
      link = word
    } else if (emailRegex.test(stripped) && !email) {
      email = stripped
    } else {
      nameParts.push(word)
    }
  }

  if (!email && !link) {
    return { name: raw }
  }

  const joinedName = nameParts.join(' ').replace(leadingSeparatorsRegex, '')
  const person = {
    name: parseString(joinedName.replace(trailingSeparatorsRegex, '$1')),
    email,
    link,
  }

  return trimObject(person)
}

const parseBracketedPerson = (raw: string): RssFeed.Person | undefined => {
  const person: RssFeed.Person = {}
  const nameParts: Array<string> = []
  const length = raw.length

  // A typed array: V8 copies a plain array on each write far past its end, which is quadratic
  // on nested brackets. 0 marks an opener without a closer, since no closer sits at index 0.
  const closeIndexes = new Int32Array(length)
  const unclosedIndexes: Record<string, Array<number>> = {
    '>': [],
    ')': [],
    ']': [],
  }

  for (let index = 0; index < length; index++) {
    const char = raw[index]

    if (openBrackets.includes(char)) {
      unclosedIndexes[closeBracketFor(char)].push(index)
      continue
    }

    if (!closeBrackets.includes(char)) {
      continue
    }

    const openIndex = unclosedIndexes[char].pop()

    if (openIndex !== undefined) {
      closeIndexes[openIndex] = index
    }
  }

  let hasUnbracketedName = false
  let i = 0

  while (i < length) {
    let chunk: string | undefined
    let isBracketed = false
    let openBracket = ''
    let closeBracket = ''

    const char = raw[i]

    if (openBrackets.includes(char)) {
      openBracket = char
      closeBracket = closeBracketFor(char)

      const start = i + 1
      const end = closeIndexes[i]

      if (end > 0) {
        isBracketed = true
        chunk = parseString(raw.slice(start, end))
        i = end + 1
      } else {
        // Unmatched bracket: treat as literal text.
        const literalStart = i
        i = start
        while (i < length && raw[i] !== '<' && raw[i] !== '(' && raw[i] !== '[') {
          i++
        }
        chunk = parseString(raw.slice(literalStart, i))
      }
    } else {
      const start = i
      while (i < length && raw[i] !== '<' && raw[i] !== '(' && raw[i] !== '[') {
        i++
      }
      chunk = parseString(raw.slice(start, i))
    }

    if (!chunk) {
      continue
    }

    const strippedChunk = stripMailto(chunk)

    if (urlRegex.test(chunk) && !person.link) {
      person.link = chunk
    } else if (emailRegex.test(strippedChunk) && !person.email) {
      person.email = strippedChunk
    } else if (isBracketed) {
      nameParts.push(hasUnbracketedName ? `${openBracket}${chunk}${closeBracket}` : chunk)
    } else {
      hasUnbracketedName = true
      nameParts.push(chunk)
    }
  }

  person.name = parseString(nameParts.join(' '))

  return trimObject(person)
}

const stripMarkup = (value: string): string => {
  // A closing tag is what tells markup from an address in angle brackets.
  if (!closingTagRegex.test(value)) {
    return value
  }

  const stripped = value.replace(cloudflareAnchorRegex, ' ').replace(tagRegex, ' ')
  const text = stripped.split(whitespaceRegex).join(' ').trim()
  const email = mailtoAnchorRegex.exec(value)?.[1]

  // An address in the text wins over the one the anchor links to.
  if (!email || !emailRegex.test(email) || text.includes('@')) {
    return text
  }

  return `${text} <${email}>`
}

export const parsePerson: ParseUtilPartial<RssFeed.Person> = (value) => {
  const text = parseSingularOf(value?.name ?? value, (v) => parseString(retrieveText(v)))
  const raw = text && stripMarkup(text)

  if (!raw) {
    return
  }

  // Step 1. Handles bare email, mailto:email, or URL-only strings.
  const simple = parseSimplePerson(raw)

  if (simple) {
    return simple
  }

  // Step 2. Handles unbracketed mixed content like "John Doe john@example.com".
  if (!hasBracketsRegex.test(raw)) {
    return parseUnbracketedPerson(raw)
  }

  // Step 3. Handles bracketed formats like "email (Name)" or "Name <email> (url)".
  return parseBracketedPerson(raw)
}

export const parseCategory: ParseUtilPartial<RssFeed.Category> = (value) => {
  const category = {
    name: parseString(retrieveText(value)),
    domain: parseString(value?.['@domain']),
  }

  return trimObject(category)
}

export const parseCloud: ParseUtilPartial<RssFeed.Cloud> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const cloud = {
    domain: parseString(value['@domain']),
    port: parseNumber(value['@port']),
    path: parseString(value['@path']),
    registerProcedure: parseString(value['@registerprocedure']),
    protocol: parseString(value['@protocol']),
  }

  return trimObject(cloud)
}

export const parseImage: ParseUtilPartial<RssFeed.Image<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const image = {
    url: parseSingularOf(value.url, (value) => parseString(retrieveText(value))),
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(value.description, (value) => parseString(retrieveText(value))),
    height: parseSingularOf(value.height, (value) => parseNumber(retrieveText(value))),
    width: parseSingularOf(value.width, (value) => parseNumber(retrieveText(value))),
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
    cc: namespaces.has('cc') ? retrieveCc(value) : undefined,
  }

  return trimObject(image)
}

export const parseTextInput: ParseUtilPartial<RssFeed.TextInput<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const textInput = {
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(value.description, (value) => parseString(retrieveText(value))),
    name: parseSingularOf(value.name, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
  }

  return trimObject(textInput)
}

export const retrieveImage: ParseUtilPartial<RssFeed.Image<DateAny>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  return (
    parseSingularOf(channel?.image, (value) => parseImage(value, options)) ??
    parseSingularOf(value?.image, (value) => parseImage(value, options))
  )
}

export const retrieveTextInput: ParseUtilPartial<RssFeed.TextInput<DateAny>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  return (
    parseSingularOf(channel?.textinput, (value) => parseTextInput(value, options)) ??
    parseSingularOf(value?.textinput, (value) => parseTextInput(value, options))
  )
}

export const retrieveWrappedItems: ParseUtilPartial<Array<RssFeed.Item<DateAny>>> = (
  channel,
  options,
) => {
  for (const path of itemWrapperPaths) {
    let elements: Array<Unreliable> = [channel]

    for (const name of [...path, 'item']) {
      elements = elements.flatMap(
        (element) => parseArrayOf(element?.[name], (value) => value) ?? [],
      )
    }

    // Checked before maxItems applies, so an empty first item does not hide the rest of the path.
    if (elements.some((element) => parseItem(element, options))) {
      return parseArrayOf(elements, (value) => parseItem(value, options), options?.maxItems)
    }
  }
}

export const retrieveItems: ParseUtilPartial<Array<RssFeed.Item<DateAny>>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  if (!isPresent(channel?.item) && !isPresent(value?.item)) {
    return retrieveWrappedItems(channel, options)
  }

  return (
    parseArrayOf(channel?.item, (value) => parseItem(value, options), options?.maxItems) ??
    parseArrayOf(value?.item, (value) => parseItem(value, options), options?.maxItems)
  )
}

export const parseSkipHours: ParseUtilPartial<Array<number>> = (value) => {
  return parseArrayOf(value?.hour, (value) => parseNumber(retrieveText(value)))
}

export const parseSkipDays: ParseUtilPartial<Array<string>> = (value) => {
  return parseArrayOf(value?.day, (value) => parseString(retrieveText(value)))
}

export const parseEnclosure: ParseUtilPartial<RssFeed.Enclosure> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const enclosure = {
    url: parseString(value['@url']),
    length: parseNumber(value['@length']),
    type: parseString(value['@type']),
  }

  return trimObject(enclosure)
}

export const parseGuid: ParseUtilPartial<RssFeed.Guid> = (value) => {
  const source = {
    value: parseString(retrieveText(value)),
    isPermaLink: parseBoolean(value?.['@ispermalink']),
  }

  return trimObject(source)
}

export const parseSource: ParseUtilPartial<RssFeed.Source> = (value) => {
  const source = {
    title: parseString(retrieveText(value)),
    url: parseString(value?.['@url']),
  }

  return trimObject(source)
}

export const parseItem: ParseUtilPartial<RssFeed.Item<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const item = {
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(value.description, (value) => parseString(retrieveText(value))),
    authors: parseArrayOf(value.author, parsePerson),
    categories: parseArrayOf(value.category, parseCategory),
    comments: parseSingularOf(value.comments, (value) => parseString(retrieveText(value))),
    enclosures: parseArrayOf(value.enclosure, parseEnclosure),
    guid: parseSingularOf(value.guid, parseGuid),
    pubDate: parseSingularOf(value.pubdate, (value) =>
      parseDate(retrieveText(value), options?.parseDateFn),
    ),
    expirationDate: parseSingularOf(value.expirationdate, (value) =>
      parseDate(retrieveText(value), options?.parseDateFn),
    ),
    source: parseSingularOf(value.source, parseSource),
    atom: namespaces.has('atom') ? retrieveAtomEntry(value, options) : undefined,
    dc: namespaces.has('dc') ? retrieveDcItemOrFeed(value, options) : undefined,
    dcterms: namespaces.has('dcterms') ? retrieveDcTermsItemOrFeed(value, options) : undefined,
    content: namespaces.has('content') ? retrieveContentItem(value) : undefined,
    slash: namespaces.has('slash') ? retrieveSlashItem(value) : undefined,
    itunes: namespaces.has('itunes') ? retrieveItunesItem(value) : undefined,
    podcast: namespaces.has('podcast') ? retrievePodcastItem(value) : undefined,
    psc: namespaces.has('psc') ? retrievePscItem(value) : undefined,
    media: namespaces.has('media') ? retrieveMediaItemOrFeed(value) : undefined,
    googleplay: namespaces.has('googleplay') ? retrieveGooglePlayItem(value) : undefined,
    spotify: namespaces.has('spotify') ? retrieveSpotifyItem(value) : undefined,
    acast: namespaces.has('acast') ? retrieveAcastItem(value) : undefined,
    rawvoice: namespaces.has('rawvoice') ? retrieveRawVoiceItem(value) : undefined,
    feedburner: namespaces.has('feedburner') ? retrieveFeedBurnerItem(value) : undefined,
    arxiv: namespaces.has('arxiv') ? retrieveArxivEntry(value) : undefined,
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
    cc: namespaces.has('cc') ? retrieveCc(value) : undefined,
    creativeCommons: namespaces.has('creativecommons')
      ? retrieveCreativeCommonsItemOrFeed(value)
      : undefined,
    thr: namespaces.has('thr') ? retrieveThrItem(value) : undefined,
    annotate: namespaces.has('annotate') ? retrieveAnnotateItem(value) : undefined,
    wfw: namespaces.has('wfw') ? retrieveWfwItem(value) : undefined,
    pingback: namespaces.has('pingback') ? retrievePingbackItem(value) : undefined,
    trackback: namespaces.has('trackback') ? retrieveTrackbackItem(value) : undefined,
    sourceNs: namespaces.has('source') ? retrieveSourceItem(value) : undefined,
    geo: namespaces.has('geo') ? retrieveGeoItemOrFeed(value) : undefined,
    georss: namespaces.has('georss') ? retrieveGeoRssItemOrFeed(value) : undefined,
    xml: retrieveXmlItemOrFeed(value),
  }

  return trimObject(item)
}

export const parseFeed: ParseUtilPartial<RssFeed.Feed<DateAny>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  if (!isPlainObject(channel)) {
    return
  }
  const namespaces = detectNamespaces(channel)
  const feed = {
    title: parseSingularOf(channel.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(channel.link, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(channel.description, (value) => parseString(retrieveText(value))),
    language: parseSingularOf(channel.language, (value) => parseString(retrieveText(value))),
    copyright: parseSingularOf(channel.copyright, (value) => parseString(retrieveText(value))),
    managingEditor: parseSingularOf(channel.managingeditor, parsePerson),
    webMaster: parseSingularOf(channel.webmaster, parsePerson),
    pubDate: parseSingularOf(channel.pubdate, (value) =>
      parseDate(retrieveText(value), options?.parseDateFn),
    ),
    lastBuildDate: parseSingularOf(channel.lastbuilddate, (value) =>
      parseDate(retrieveText(value), options?.parseDateFn),
    ),
    categories: parseArrayOf(channel.category, parseCategory),
    generator: parseSingularOf(channel.generator, (value) => parseString(retrieveText(value))),
    docs: parseSingularOf(channel.docs, (value) => parseString(retrieveText(value))),
    cloud: parseSingularOf(channel.cloud, parseCloud),
    ttl: parseSingularOf(channel.ttl, (value) => parseNumber(retrieveText(value))),
    image: retrieveImage(value, options),
    rating: parseSingularOf(channel.rating, (value) => parseString(retrieveText(value))),
    textInput: retrieveTextInput(value, options),
    skipHours: parseSingularOf(channel.skiphours, parseSkipHours),
    skipDays: parseSingularOf(channel.skipdays, parseSkipDays),
    items: retrieveItems(value, options),
    atom: namespaces.has('atom') ? retrieveAtomFeed(channel, options) : undefined,
    dc: namespaces.has('dc') ? retrieveDcItemOrFeed(channel, options) : undefined,
    dcterms: namespaces.has('dcterms') ? retrieveDcTermsItemOrFeed(channel, options) : undefined,
    sy: namespaces.has('sy') ? retrieveSyFeed(channel, options) : undefined,
    itunes: namespaces.has('itunes') ? retrieveItunesFeed(channel) : undefined,
    podcast: namespaces.has('podcast') ? retrievePodcastFeed(channel, options) : undefined,
    media: namespaces.has('media') ? retrieveMediaItemOrFeed(channel) : undefined,
    googleplay: namespaces.has('googleplay') ? retrieveGooglePlayFeed(channel) : undefined,
    spotify: namespaces.has('spotify') ? retrieveSpotifyFeed(channel) : undefined,
    acast: namespaces.has('acast') ? retrieveAcastFeed(channel) : undefined,
    rawvoice: namespaces.has('rawvoice') ? retrieveRawVoiceFeed(channel, options) : undefined,
    feedburner: namespaces.has('feedburner') ? retrieveFeedBurnerFeed(channel) : undefined,
    feedpress: namespaces.has('feedpress') ? retrieveFeedPressFeed(channel) : undefined,
    opensearch: namespaces.has('opensearch') ? retrieveOpenSearchFeed(channel) : undefined,
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(channel, options) : undefined,
    cc: namespaces.has('cc') ? retrieveCc(channel) : undefined,
    creativeCommons: namespaces.has('creativecommons')
      ? retrieveCreativeCommonsItemOrFeed(channel)
      : undefined,
    admin: namespaces.has('admin') ? retrieveAdminFeed(channel) : undefined,
    pingback: namespaces.has('pingback') ? retrievePingbackFeed(channel) : undefined,
    sourceNs: namespaces.has('source') ? retrieveSourceFeed(channel) : undefined,
    blogChannel: namespaces.has('blogchannel') ? retrieveBlogChannelFeed(channel) : undefined,
    geo: namespaces.has('geo') ? retrieveGeoItemOrFeed(channel) : undefined,
    georss: namespaces.has('georss') ? retrieveGeoRssItemOrFeed(channel) : undefined,
    xml: retrieveXmlItemOrFeed(value),
  }

  return trimObject(feed)
}

export const retrieveFeed: ParseUtilPartial<RssFeed.Feed<DateAny>> = (value, options) => {
  return parseSingularOf(value?.rss, (value) => parseFeed(value, options))
}
