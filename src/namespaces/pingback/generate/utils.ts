import { isPlainObject, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import { generateCdataString, parseArrayItems } from '../../../common/utils.js'
import type { PingbackNs } from '../common/types.js'

export const generateItem: GenerateUtil<PingbackNs.Item> = (item) => {
  if (!isPlainObject(item)) {
    return
  }

  const value = {
    'pingback:server': generateCdataString(item.server),
    'pingback:target': generateCdataString(item.target),
    'pingback:about': parseArrayItems(item.abouts, generateCdataString),
  }

  return trimObject(value)
}

export const generateFeed: GenerateUtil<PingbackNs.Feed> = (feed) => {
  if (!isPlainObject(feed)) {
    return
  }

  const value = {
    'pingback:to': generateCdataString(feed.to),
  }

  return trimObject(value)
}
