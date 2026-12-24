import { isPlainObject, isString, trimObject } from 'trousse'
import type { ParseUtilExact, ParseUtilPartial } from '../../../common/types.js'
import { parseString } from '../../../common/utils.js'
import type { XmlNs } from '../common/types.js'

// An empty xml:lang is kept: XML says it resets the language an outer element declared.
// See: https://www.w3.org/TR/xml/#sec-lang-tag.
export const parseLang: ParseUtilExact<string> = (value) => {
  if (isString(value) && !value) {
    return value
  }

  return parseString(value)
}

export const retrieveItemOrFeed: ParseUtilPartial<XmlNs.ItemOrFeed> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const itemOrFeed = {
    lang: parseLang(value['@xml:lang']),
    base: parseString(value['@xml:base']),
    space: parseString(value['@xml:space']),
    id: parseString(value['@xml:id']),
  }

  return trimObject(itemOrFeed)
}

// The nearest declared value wins per attribute, with no url resolving for xml:base.
export const mergeItemOrFeed = (
  outer: XmlNs.ItemOrFeed | undefined,
  inner: XmlNs.ItemOrFeed | undefined,
): XmlNs.ItemOrFeed | undefined => {
  const merged = {
    ...outer,
    ...inner,
  }

  return trimObject(merged)
}
