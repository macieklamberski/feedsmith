import { isPlainObject, trimObject } from 'trousse'
import type { ParseUtilPartial } from '../../../common/types.js'
import {
  parseBoolean,
  parseNumber,
  parseSingularOf,
  parseString,
  retrieveAttributeOrText,
  retrieveText,
} from '../../../common/utils.js'
import type { SpotifyNs } from '../common/types.js'

export const parseLimit: ParseUtilPartial<SpotifyNs.Limit> = (value) => {
  const limit = {
    recentCount: retrieveAttributeOrText(value, '@recentcount', parseNumber),
  }

  return trimObject(limit)
}

export const parsePartner: ParseUtilPartial<SpotifyNs.Partner> = (value) => {
  const id = retrieveAttributeOrText(value, '@id', parseString)

  if (!id) {
    return
  }

  return { id }
}

export const parseSandbox: ParseUtilPartial<SpotifyNs.Sandbox> = (value) => {
  const enabled = retrieveAttributeOrText(value, '@enabled', parseBoolean)

  if (enabled === undefined) {
    return
  }

  return { enabled }
}

export const parseFeedAccess: ParseUtilPartial<SpotifyNs.FeedAccess> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const access = {
    partner: parseSingularOf(value.partner, parsePartner),
    sandbox: parseSingularOf(value.sandbox, parseSandbox),
  }

  return trimObject(access)
}

export const parseEntitlement: ParseUtilPartial<SpotifyNs.Entitlement> = (value) => {
  const name = retrieveAttributeOrText(value, '@name', parseString)

  if (!name) {
    return
  }

  return { name }
}

export const parseItemAccess: ParseUtilPartial<SpotifyNs.ItemAccess> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const access = {
    entitlement: parseSingularOf(value.entitlement, parseEntitlement),
  }

  return trimObject(access)
}

export const retrieveFeed: ParseUtilPartial<SpotifyNs.Feed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const feed = {
    limit: parseSingularOf(value['spotify:limit'], parseLimit),
    countryOfOrigin: parseSingularOf(value['spotify:countryoforigin'], (value) =>
      parseString(retrieveText(value)),
    ),
    access: parseSingularOf(value['spotify:access'], parseFeedAccess),
  }

  return trimObject(feed)
}

export const retrieveItem: ParseUtilPartial<SpotifyNs.Item> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const item = {
    access: parseSingularOf(value['spotify:access'], parseItemAccess),
  }

  return trimObject(item)
}
