import { coerceArray, isPlainObject, trimObject } from 'trousse'
import type { DateAny, Unreliable } from '../../../common/types.js'
import {
  detectNamespaces,
  parseArrayOf,
  parseSingular,
  parseSingularOf,
  parseString,
  retrieveText,
  trimArray,
} from '../../../common/utils.js'
import { retrieveFeed as retrieveAdminFeed } from '../../../namespaces/admin/parse/utils.js'
import {
  retrieveEntry as retrieveAtomEntry,
  retrieveFeed as retrieveAtomFeed,
} from '../../../namespaces/atom/parse/utils.js'
import type { CcNs } from '../../../namespaces/cc/common/types.js'
import {
  parseLicense as parseCcLicense,
  retrieveItemOrFeed as retrieveCc,
} from '../../../namespaces/cc/parse/utils.js'
import { retrieveItem as retrieveContentItem } from '../../../namespaces/content/parse/utils.js'
import { retrieveItemOrFeed as retrieveDcItemOrFeed } from '../../../namespaces/dc/parse/utils.js'
import { retrieveItemOrFeed as retrieveDcTermsItemOrFeed } from '../../../namespaces/dcterms/parse/utils.js'
import {
  retrieveFeed as retrieveFeedBurnerFeed,
  retrieveItem as retrieveFeedBurnerItem,
} from '../../../namespaces/feedburner/parse/utils.js'
import { retrieveItemOrFeed as retrieveGeoItemOrFeed } from '../../../namespaces/geo/parse/utils.js'
import { retrieveItemOrFeed as retrieveGeoRssItemOrFeed } from '../../../namespaces/georss/parse/utils.js'
import { retrieveItemOrFeed as retrieveMediaItemOrFeed } from '../../../namespaces/media/parse/utils.js'
import { retrieveFeed as retrieveOpenSearchFeed } from '../../../namespaces/opensearch/parse/utils.js'
import { retrieveItem as retrievePingbackItem } from '../../../namespaces/pingback/parse/utils.js'
import { retrieveItemOrFeed as retrievePrismItemOrFeed } from '../../../namespaces/prism/parse/utils.js'
import { retrieveAbout as retrieveRdfAbout } from '../../../namespaces/rdf/parse/utils.js'
import { retrieveItem as retrieveSlashItem } from '../../../namespaces/slash/parse/utils.js'
import { retrieveFeed as retrieveSyFeed } from '../../../namespaces/sy/parse/utils.js'
import { retrieveItem as retrieveTrackbackItem } from '../../../namespaces/trackback/parse/utils.js'
import { retrieveItem as retrieveWfwItem } from '../../../namespaces/wfw/parse/utils.js'
import { retrieveItemOrFeed as retrieveXmlItemOrFeed } from '../../../namespaces/xml/parse/utils.js'
import type { ParseUtilPartial, RdfFeed } from '../common/types.js'

const retrieveByAbout = (elements: Unreliable, resourceUri: string | undefined): unknown => {
  if (!resourceUri) {
    return
  }

  const array = coerceArray(elements)

  return array.find((el) => parseString(el?.['@about']) === resourceUri)
}

const findByTocReference = (value: unknown, property: string): unknown => {
  if (!isPlainObject(value)) {
    return
  }

  const channel = parseSingular(value.channel as Unreliable)
  const resourceRef = parseSingular(channel?.[property])
  const resourceUri = parseString(resourceRef?.['@resource'])

  return retrieveByAbout(value[property], resourceUri)
}

export const parseImage: ParseUtilPartial<RdfFeed.Image<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const image = {
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    url: parseSingularOf(value.url, (value) => parseString(retrieveText(value))),
    rdf: retrieveRdfAbout(value),
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
    cc: namespaces.has('cc') ? retrieveCc(value) : undefined,
  }

  return trimObject(image)
}

// Some generators write the whole image inside the channel, as RSS 2.0 does.
export const retrieveImage: ParseUtilPartial<RdfFeed.Image<DateAny>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  return (
    parseImage(findByTocReference(value, 'image'), options) ??
    parseSingularOf(value?.image, (value) => parseImage(value, options)) ??
    parseSingularOf(channel?.image, (value) => parseImage(value, options))
  )
}

export const parseTextInput: ParseUtilPartial<RdfFeed.TextInput<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const textInput = {
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(value.description, (value) => parseString(retrieveText(value))),
    name: parseSingularOf(value.name, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    rdf: retrieveRdfAbout(value),
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
  }

  return trimObject(textInput)
}

// Read inside the channel too, as the image is.
export const retrieveTextInput: ParseUtilPartial<RdfFeed.TextInput<DateAny>> = (value, options) => {
  const channel = parseSingular(value?.channel)

  return (
    parseTextInput(findByTocReference(value, 'textinput'), options) ??
    parseSingularOf(value?.textinput, (value) => parseTextInput(value, options)) ??
    parseSingularOf(channel?.textinput, (value) => parseTextInput(value, options))
  )
}

export const parseItem: ParseUtilPartial<RdfFeed.Item<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const namespaces = detectNamespaces(value)
  const item = {
    title: parseSingularOf(value.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(value.link, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(value.description, (value) => parseString(retrieveText(value))),
    rdf: retrieveRdfAbout(value),
    atom: namespaces.has('atom') ? retrieveAtomEntry(value, options) : undefined,
    dc: namespaces.has('dc') ? retrieveDcItemOrFeed(value, options) : undefined,
    dcterms: namespaces.has('dcterms') ? retrieveDcTermsItemOrFeed(value, options) : undefined,
    content: namespaces.has('content') ? retrieveContentItem(value) : undefined,
    slash: namespaces.has('slash') ? retrieveSlashItem(value) : undefined,
    media: namespaces.has('media') ? retrieveMediaItemOrFeed(value) : undefined,
    feedburner: namespaces.has('feedburner') ? retrieveFeedBurnerItem(value) : undefined,
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(value, options) : undefined,
    cc: namespaces.has('cc') ? retrieveCc(value) : undefined,
    wfw: namespaces.has('wfw') ? retrieveWfwItem(value) : undefined,
    pingback: namespaces.has('pingback') ? retrievePingbackItem(value) : undefined,
    trackback: namespaces.has('trackback') ? retrieveTrackbackItem(value) : undefined,
    geo: namespaces.has('geo') ? retrieveGeoItemOrFeed(value) : undefined,
    georss: namespaces.has('georss') ? retrieveGeoRssItemOrFeed(value) : undefined,
    xml: retrieveXmlItemOrFeed(value),
  }

  return trimObject(item)
}

export const retrieveItems: ParseUtilPartial<Array<RdfFeed.Item<DateAny>>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const channel = parseSingular(value.channel as Unreliable)
  // Some generators nest the items inside the channel and some split the ToC into several Seq.
  const itemElements = value.item ?? channel?.item
  const tocItems = parseSingular(channel?.items)
  const tocLis = parseArrayOf(tocItems?.seq, (seq) => seq?.li)?.flat()
  const itemUris = parseArrayOf(tocLis, (li) => parseString(li?.['@resource']), options?.maxItems)
  const tocElements: Array<unknown> = []

  if (itemUris?.length) {
    // Some generators give several items the same rdf:about.
    const elementsByUri = new Map<unknown, Array<unknown>>()

    for (const element of parseArrayOf(itemElements, (element) => element) ?? []) {
      const uri = parseString(element?.['@about'])
      const elements = elementsByUri.get(uri)

      if (elements) {
        elements.push(element)
      } else {
        elementsByUri.set(uri, [element])
      }
    }

    for (const elements of elementsByUri.values()) {
      elements.reverse()
    }

    for (const uri of itemUris) {
      const element = elementsByUri.get(uri)?.pop()

      if (element) {
        tocElements.push(element)
      }
    }
  }

  const items = trimArray(tocElements, (value) => parseItem(value, options))

  if (items?.length) {
    return items
  }

  return parseArrayOf(itemElements, (value) => parseItem(value, options), options?.maxItems)
}

// The cc:License elements sit at the root, beside the channel, not inside it.
export const retrieveCcFeed: ParseUtilPartial<CcNs.Feed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const channel = parseSingular(value.channel as Unreliable)

  // A license published as RDF on its own has no channel and is not a feed.
  if (!isPlainObject(channel)) {
    return
  }

  const cc = {
    ...retrieveCc(channel),
    licenses: parseArrayOf(value['cc:license'], parseCcLicense),
  }

  return trimObject(cc)
}

export const parseFeed: ParseUtilPartial<RdfFeed.Feed<DateAny>> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const channel = parseSingular(value.channel as Unreliable)
  const namespaces = detectNamespaces(channel)
  const rootNamespaces = detectNamespaces(value)
  const feed = {
    title: parseSingularOf(channel?.title, (value) => parseString(retrieveText(value))),
    link: parseSingularOf(channel?.link, (value) => parseString(retrieveText(value))),
    description: parseSingularOf(channel?.description, (value) => parseString(retrieveText(value))),
    image: retrieveImage(value, options),
    items: retrieveItems(value, options),
    textInput: retrieveTextInput(value, options),
    rdf: retrieveRdfAbout(channel),
    atom: namespaces.has('atom') ? retrieveAtomFeed(channel, options) : undefined,
    dc: namespaces.has('dc') ? retrieveDcItemOrFeed(channel, options) : undefined,
    dcterms: namespaces.has('dcterms') ? retrieveDcTermsItemOrFeed(channel, options) : undefined,
    sy: namespaces.has('sy') ? retrieveSyFeed(channel, options) : undefined,
    media: namespaces.has('media') ? retrieveMediaItemOrFeed(channel) : undefined,
    feedburner: namespaces.has('feedburner') ? retrieveFeedBurnerFeed(channel) : undefined,
    opensearch: namespaces.has('opensearch') ? retrieveOpenSearchFeed(channel) : undefined,
    prism: namespaces.has('prism') ? retrievePrismItemOrFeed(channel, options) : undefined,
    cc: namespaces.has('cc') || rootNamespaces.has('cc') ? retrieveCcFeed(value) : undefined,
    admin: namespaces.has('admin') ? retrieveAdminFeed(channel) : undefined,
    geo: namespaces.has('geo') ? retrieveGeoItemOrFeed(channel) : undefined,
    georss: namespaces.has('georss') ? retrieveGeoRssItemOrFeed(channel) : undefined,
    xml: retrieveXmlItemOrFeed(value),
  }

  return trimObject(feed)
}

export const retrieveFeed: ParseUtilPartial<RdfFeed.Feed<DateAny>> = (value, options) => {
  return parseSingularOf(value?.rdf, (value) => parseFeed(value, options))
}
