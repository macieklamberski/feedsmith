import { isNonEmptyString, isPlainObject, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import {
  generateBoolean,
  generateCdataString,
  generateCsvOf,
  generateNumber,
  generatePlainString,
  generateYesNoBoolean,
  parseArrayItems,
} from '../../../common/utils.js'
import type { ItunesNs } from '../common/types.js'

export const generateImage: GenerateUtil<string> = (image) => {
  if (!isNonEmptyString(image)) {
    return
  }

  return {
    '@href': generatePlainString(image),
  }
}

export const generateCategory: GenerateUtil<ItunesNs.Category> = (category) => {
  if (!isPlainObject(category)) {
    return
  }

  const value = {
    '@text': generatePlainString(category.text),
    'itunes:category': parseArrayItems(category.categories, generateCategory),
  }

  return trimObject(value)
}

export const generateOwner: GenerateUtil<ItunesNs.Owner> = (owner) => {
  if (!isPlainObject(owner)) {
    return
  }

  const value = {
    'itunes:name': generateCdataString(owner.name),
    'itunes:email': generateCdataString(owner.email),
  }

  return trimObject(value)
}

export const generateItem: GenerateUtil<ItunesNs.Item> = (item) => {
  if (!isPlainObject(item)) {
    return
  }

  const value = {
    'itunes:duration': generateNumber(item.duration),
    'itunes:image': generateImage(item.image),
    'itunes:explicit': generateBoolean(item.explicit),
    'itunes:author': generateCdataString(item.author),
    'itunes:title': generateCdataString(item.title),
    'itunes:episode': generateNumber(item.episode),
    'itunes:season': generateNumber(item.season),
    'itunes:episodeType': generateCdataString(item.episodeType),
    'itunes:block': generateYesNoBoolean(item.block),
    'itunes:order': generateNumber(item.order),
    'itunes:isClosedCaptioned': generateYesNoBoolean(item.isClosedCaptioned),
    'itunes:summary': generateCdataString(item.summary),
    'itunes:subtitle': generateCdataString(item.subtitle),
    'itunes:keywords': generateCsvOf(item.keywords),
  }

  return trimObject(value)
}

export const generateFeed: GenerateUtil<ItunesNs.Feed> = (feed) => {
  if (!isPlainObject(feed)) {
    return
  }

  const value = {
    'itunes:image': generateImage(feed.image),
    'itunes:category': parseArrayItems(feed.categories, generateCategory),
    'itunes:explicit': generateBoolean(feed.explicit),
    'itunes:author': generateCdataString(feed.author),
    'itunes:title': generateCdataString(feed.title),
    'itunes:type': generateCdataString(feed.type),
    'itunes:new-feed-url': generateCdataString(feed.newFeedUrl),
    'itunes:block': generateYesNoBoolean(feed.block),
    'itunes:complete': generateYesNoBoolean(feed.complete),
    'itunes:applepodcastsverify': generateCdataString(feed.applePodcastsVerify),
    'itunes:summary': generateCdataString(feed.summary),
    'itunes:subtitle': generateCdataString(feed.subtitle),
    'itunes:keywords': generateCsvOf(feed.keywords),
    'itunes:owner': generateOwner(feed.owner),
  }

  return trimObject(value)
}
