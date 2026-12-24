import { isPlainObject, isString, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import { generatePlainString } from '../../../common/utils.js'
import type { XmlNs } from '../common/types.js'

// An empty xml:lang is kept: XML says it resets the language an outer element declared.
// See: https://www.w3.org/TR/xml/#sec-lang-tag.
export const generateLang: GenerateUtil<string> = (value) => {
  if (isString(value) && !value) {
    return value
  }

  return generatePlainString(value)
}

export const generateItemOrFeed: GenerateUtil<XmlNs.ItemOrFeed> = (itemOrFeed) => {
  if (!isPlainObject(itemOrFeed)) {
    return
  }

  const value = {
    '@xml:lang': generateLang(itemOrFeed.lang),
    '@xml:base': generatePlainString(itemOrFeed.base),
    '@xml:space': generatePlainString(itemOrFeed.space),
    '@xml:id': generatePlainString(itemOrFeed.id),
  }

  return trimObject(value)
}
