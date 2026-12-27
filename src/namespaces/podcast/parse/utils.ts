import { isPlainObject, trimObject } from 'trousse'
import type {
  DateAny,
  ParseMainOptions,
  ParseUtilExact,
  ParseUtilPartial,
} from '../../../common/types.js'
import {
  parseArrayOf,
  parseBoolean,
  parseDate,
  parseHttpAddress,
  parseNumber,
  parseSingularOf,
  parseString,
  parseYesNoBoolean,
  retrieveAttributeOrText,
  retrieveText,
  trimArray,
} from '../../../common/utils.js'
import type { PodcastNs } from '../common/types.js'

const whitespaceRegex = /\s+/
const trailingWRegex = /w$/
const srcsetAddressRegex = /^https?:\/\//i

export const parseTranscript: ParseUtilPartial<PodcastNs.Transcript> = (value) => {
  const transcript = {
    url: retrieveAttributeOrText(value, '@url', parseString, parseHttpAddress),
    type: parseString(value?.['@type']),
    language: parseString(value?.['@language']),
    rel: parseString(value?.['@rel']),
  }

  return trimObject(transcript)
}

export const parseLocked: ParseUtilPartial<PodcastNs.Locked> = (value) => {
  const locked = {
    value: parseYesNoBoolean(retrieveText(value)),
    owner: parseString(value?.['@owner']),
  }

  return trimObject(locked)
}

export const parseFunding: ParseUtilPartial<PodcastNs.Funding> = (value) => {
  const funding = {
    url: retrieveAttributeOrText(value, '@url', parseString, parseHttpAddress),
    display: parseString(value?.['#text']),
  }

  return trimObject(funding)
}

export const parseChapters: ParseUtilPartial<PodcastNs.Chapters> = (value) => {
  const chapters = {
    // Podigee writes the address in `href`, which the spec does not define.
    url:
      retrieveAttributeOrText(value, '@url', parseString, parseHttpAddress) ??
      parseString(value?.['@href']),
    type: parseString(value?.['@type']),
  }

  return trimObject(chapters)
}

export const parseSoundbite: ParseUtilPartial<PodcastNs.Soundbite> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const soundbite = {
    startTime: parseNumber(value['@starttime']),
    duration: parseNumber(value['@duration']),
    display: parseString(retrieveText(value)),
  }

  return trimObject(soundbite)
}

export const parsePerson: ParseUtilPartial<PodcastNs.Person> = (value) => {
  const person = {
    display: parseString(retrieveText(value)),
    role: parseString(value?.['@role']),
    group: parseString(value?.['@group']),
    img: parseString(value?.['@img']),
    href: parseString(value?.['@href']),
  }

  return trimObject(person)
}

export const parseLocation: ParseUtilPartial<PodcastNs.Location> = (value) => {
  const location = {
    display: parseString(retrieveText(value)),
    rel: parseString(value?.['@rel']),
    geo: parseString(value?.['@geo']),
    osm: parseString(value?.['@osm']),
    country: parseString(value?.['@country']),
  }

  return trimObject(location)
}

export const parseSeason: ParseUtilPartial<PodcastNs.Season> = (value) => {
  const season = {
    number: parseNumber(retrieveText(value)),
    name: parseString(value?.['@name']),
  }

  return trimObject(season)
}

export const parseEpisode: ParseUtilPartial<PodcastNs.Episode> = (value) => {
  const episode = {
    number: parseNumber(retrieveText(value)),
    display: parseString(value?.['@display']),
  }

  return trimObject(episode)
}

export const parseTrailer: ParseUtilPartial<
  PodcastNs.Trailer<DateAny>,
  ParseMainOptions<DateAny>
> = (value, options) => {
  const trailer = {
    display: parseString(value?.['#text']),
    url: retrieveAttributeOrText(value, '@url', parseString, parseHttpAddress),
    pubDate: parseDate(value?.['@pubdate'], options?.parseDateFn),
    length: parseNumber(value?.['@length']),
    type: parseString(value?.['@type']),
    season: parseNumber(value?.['@season']),
  }

  return trimObject(trailer)
}

export const parseLicense: ParseUtilPartial<PodcastNs.License> = (value) => {
  const license = {
    display: parseString(retrieveText(value)),
    url: parseString(value?.['@url']),
  }

  return trimObject(license)
}

export const parseAlternateEnclosure: ParseUtilPartial<PodcastNs.AlternateEnclosure> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const alternateEnclosure = {
    type: parseString(value['@type']),
    length: parseNumber(value['@length']),
    bitrate: parseNumber(value['@bitrate']),
    height: parseNumber(value['@height']),
    lang: parseString(value['@lang']),
    title: parseString(value['@title']),
    rel: parseString(value['@rel']),
    codecs: parseString(value['@codecs']),
    default: parseBoolean(value['@default']),
    sources: parseArrayOf(value['podcast:source'], parseSource),
    integrity: parseSingularOf(value['podcast:integrity'], parseIntegrity),
  }

  return trimObject(alternateEnclosure)
}

export const parseSource: ParseUtilPartial<PodcastNs.Source> = (value) => {
  const source = {
    uri: retrieveAttributeOrText(value, '@uri', parseString),
    contentType: parseString(value?.['@contenttype']),
  }

  return trimObject(source)
}

export const parseIntegrity: ParseUtilPartial<PodcastNs.Integrity> = (value) => {
  const integrity = {
    type: parseString(value?.['@type']),
    value: retrieveAttributeOrText(value, '@value', parseString),
  }

  return trimObject(integrity)
}

export const parseValue: ParseUtilPartial<PodcastNs.Value> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const parsed = {
    type: parseString(value['@type']),
    method: parseString(value['@method']),
    suggested: parseNumber(value['@suggested']),
    valueRecipients: parseArrayOf(value['podcast:valuerecipient'], parseValueRecipient),
    valueTimeSplits: parseArrayOf(value['podcast:valuetimesplit'], parseValueTimeSplit),
  }

  return trimObject(parsed)
}

export const parseValueRecipient: ParseUtilPartial<PodcastNs.ValueRecipient> = (value) => {
  const valueRecipient = {
    name: parseString(value?.['@name']),
    customKey: parseString(value?.['@customkey']),
    customValue: parseString(value?.['@customvalue']),
    type: parseString(value?.['@type']),
    address: retrieveAttributeOrText(value, '@address', parseString),
    split: parseNumber(value?.['@split']),
    fee: parseBoolean(value?.['@fee']),
  }

  return trimObject(valueRecipient)
}

export const parseImage: ParseUtilPartial<PodcastNs.Image> = (value) => {
  const image = {
    href: retrieveAttributeOrText(value, '@href', parseString, parseHttpAddress),
    alt: parseString(value?.['@alt']),
    aspectRatio: parseString(value?.['@aspect-ratio']),
    width: parseNumber(value?.['@width']),
    height: parseNumber(value?.['@height']),
    type: parseString(value?.['@type']),
    purpose: parseString(value?.['@purpose']),
  }

  return trimObject(image)
}

const parseSrcsetText: ParseUtilExact<string> = (value) => {
  const srcset = parseString(value)

  if (srcset && srcsetAddressRegex.test(srcset)) {
    return srcset
  }
}

export const parseImages: ParseUtilPartial<Array<PodcastNs.Image>> = (value) => {
  const srcset = retrieveAttributeOrText(value, '@srcset', parseString, parseSrcsetText)

  if (!srcset) {
    return
  }

  const images: Array<PodcastNs.Image> = []
  const segments = srcset.split(',')

  for (const segment of segments) {
    const [href, width] = segment.trim().split(whitespaceRegex)

    const image = {
      href: parseString(href),
      width: parseNumber(width?.replace(trailingWRegex, '')),
    }

    images.push(image)
  }

  return trimArray(images, trimObject)
}

export const retrieveImages: ParseUtilPartial<Array<PodcastNs.Image>> = (value) => {
  const images = parseArrayOf(value['podcast:image'], parseImage)
  const attributeImages = parseArrayOf(value['podcast:image'], (image) => {
    if (isPlainObject(image)) {
      return parseImage({ ...image, '#text': undefined })
    }
  })

  if (attributeImages) {
    return images
  }

  // An address written as text comes last, so it never hides the images a srcset lists.
  return parseSingularOf(value['podcast:images'], parseImages) ?? images
}

export const parseLiveItem: ParseUtilPartial<
  PodcastNs.LiveItem<DateAny>,
  ParseMainOptions<DateAny>
> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const liveItem = {
    ...retrieveItem(value),
    status: parseString(value['@status']),
    start: parseDate(value['@start'], options?.parseDateFn),
    end: parseDate(value['@end'], options?.parseDateFn),
  }

  return trimObject(liveItem)
}

export const parseContentLink: ParseUtilPartial<PodcastNs.ContentLink> = (value) => {
  const contentLink = {
    href: retrieveAttributeOrText(value, '@href', parseString, parseHttpAddress),
    display: parseString(value?.['#text']),
  }

  return trimObject(contentLink)
}

export const parseSocialInteract: ParseUtilPartial<PodcastNs.SocialInteract> = (value) => {
  const socialInteract = {
    uri: retrieveAttributeOrText(value, '@uri', parseString, parseHttpAddress),
    protocol: parseString(value?.['@protocol']),
    accountId: parseString(value?.['@accountid']),
    accountUrl: parseString(value?.['@accounturl']),
    priority: parseNumber(value?.['@priority']),
  }

  return trimObject(socialInteract)
}

export const parseChat: ParseUtilPartial<PodcastNs.Chat> = (value) => {
  const chat = {
    server: retrieveAttributeOrText(value, '@server', parseString),
    protocol: parseString(value?.['@protocol']),
    accountId: parseString(value?.['@accountid']),
    space: parseString(value?.['@space']),
  }

  return trimObject(chat)
}

export const parseBlock: ParseUtilPartial<PodcastNs.Block> = (value) => {
  const block = {
    value: parseYesNoBoolean(retrieveText(value)),
    id: parseString(value?.['@id']),
  }

  return trimObject(block)
}

export const parseTxt: ParseUtilPartial<PodcastNs.Txt> = (value) => {
  const txt = {
    display: parseString(retrieveText(value)),
    purpose: parseString(value?.['@purpose']),
  }

  return trimObject(txt)
}

export const parseRemoteItem: ParseUtilPartial<PodcastNs.RemoteItem> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const remoteItem = {
    feedGuid: parseString(value['@feedguid']),
    feedUrl: parseString(value['@feedurl']),
    itemGuid: parseString(value['@itemguid']),
    medium: parseString(value['@medium']),
    title: parseString(value['@title']),
  }

  return trimObject(remoteItem)
}

export const parsePodroll: ParseUtilPartial<PodcastNs.Podroll> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const podroll = {
    remoteItems: parseArrayOf(value['podcast:remoteitem'], parseRemoteItem),
  }

  return trimObject(podroll)
}

export const parseUpdateFrequency: ParseUtilPartial<
  PodcastNs.UpdateFrequency<DateAny>,
  ParseMainOptions<DateAny>
> = (value, options) => {
  const updateFrequency = {
    display: parseString(retrieveText(value)),
    complete: parseBoolean(value?.['@complete']),
    dtstart: parseDate(value?.['@dtstart'], options?.parseDateFn),
    rrule: parseString(value?.['@rrule']),
  }

  return trimObject(updateFrequency)
}

export const parsePodping: ParseUtilPartial<PodcastNs.Podping> = (value) => {
  const podping = {
    usesPodping: retrieveAttributeOrText(value, '@usespodping', parseBoolean),
  }

  return trimObject(podping)
}

export const parsePublisher: ParseUtilPartial<PodcastNs.Publisher> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const publisher = {
    remoteItem: parseSingularOf(value['podcast:remoteitem'], parseRemoteItem),
  }

  return trimObject(publisher)
}

export const parseValueTimeSplit: ParseUtilPartial<PodcastNs.ValueTimeSplit> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const valueTimeSplit = {
    startTime: parseNumber(value['@starttime']),
    duration: parseNumber(value['@duration']),
    remoteStartTime: parseNumber(value['@remotestarttime']),
    remotePercentage: parseNumber(value['@remotepercentage']),
    remoteItem: parseSingularOf(value['podcast:remoteitem'], parseRemoteItem),
    valueRecipients: parseArrayOf(value['podcast:valuerecipient'], parseValueRecipient),
  }

  return trimObject(valueTimeSplit)
}

export const retrieveItem: ParseUtilPartial<PodcastNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    transcripts: parseArrayOf(value['podcast:transcript'], parseTranscript),
    fundings: parseArrayOf(value['podcast:funding'], parseFunding),
    chapters: parseSingularOf(value['podcast:chapters'], parseChapters),
    soundbites: parseArrayOf(value['podcast:soundbite'], parseSoundbite),
    persons: parseArrayOf(value['podcast:person'], parsePerson),
    locations: parseArrayOf(value['podcast:location'], parseLocation),
    season: parseSingularOf(value['podcast:season'], parseSeason),
    episode: parseSingularOf(value['podcast:episode'], parseEpisode),
    license: parseSingularOf(value['podcast:license'], parseLicense),
    alternateEnclosures: parseArrayOf(value['podcast:alternateenclosure'], parseAlternateEnclosure),
    values: parseArrayOf(value['podcast:value'], parseValue),
    images: retrieveImages(value),
    contentLinks: parseArrayOf(value['podcast:contentlink'], parseContentLink),
    socialInteracts: parseArrayOf(value['podcast:socialinteract'], parseSocialInteract),
    txts: parseArrayOf(value['podcast:txt'], parseTxt),
    chat: parseSingularOf(value['podcast:chat'], parseChat),
  }

  return trimObject(item)
}

export const retrieveFeed: ParseUtilPartial<PodcastNs.Feed<DateAny>, ParseMainOptions<DateAny>> = (
  value,
  options,
) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    locked: parseSingularOf(value['podcast:locked'], parseLocked),
    fundings: parseArrayOf(value['podcast:funding'], parseFunding),
    persons: parseArrayOf(value['podcast:person'], parsePerson),
    locations: parseArrayOf(value['podcast:location'], parseLocation),
    trailers: parseArrayOf(value['podcast:trailer'], (value) => parseTrailer(value, options)),
    license: parseSingularOf(value['podcast:license'], parseLicense),
    guid: parseSingularOf(value['podcast:guid'], (value) => parseString(retrieveText(value))),
    values: parseArrayOf(value['podcast:value'], parseValue),
    medium: parseSingularOf(value['podcast:medium'], (value) => parseString(retrieveText(value))),
    images: retrieveImages(value),
    liveItems: parseArrayOf(value['podcast:liveitem'], (value) => parseLiveItem(value, options)),
    blocks: parseArrayOf(value['podcast:block'], parseBlock),
    socialInteracts: parseArrayOf(value['podcast:socialinteract'], parseSocialInteract),
    txts: parseArrayOf(value['podcast:txt'], parseTxt),
    remoteItems: parseArrayOf(value['podcast:remoteitem'], parseRemoteItem),
    podroll: parseSingularOf(value['podcast:podroll'], parsePodroll),
    updateFrequency: parseSingularOf(value['podcast:updatefrequency'], (value) =>
      parseUpdateFrequency(value, options),
    ),
    podping: parseSingularOf(value['podcast:podping'], parsePodping),
    chat: parseSingularOf(value['podcast:chat'], parseChat),
    publisher: parseSingularOf(value['podcast:publisher'], parsePublisher),
  }

  return trimObject(feed)
}
