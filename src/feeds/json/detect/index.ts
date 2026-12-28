import { isNonEmptyString, isPlainObject } from 'trousse'
import { isNonEmptyStringOrNumber, parseJsonObject } from '../../../common/utils.js'
import { createCaseInsensitiveGetter } from '../parse/utils.js'

const postFields = ['id', 'url', 'content_html', 'content_text']

const isPost = (value: unknown): boolean => {
  if (!isPlainObject(value)) {
    return false
  }

  const get = createCaseInsensitiveGetter(value)

  return postFields.some((field) => isNonEmptyStringOrNumber(get(field)))
}

export const detect = (value: unknown): value is object => {
  const json = parseJsonObject(value)

  if (!isPlainObject(json)) {
    return false
  }

  const get = createCaseInsensitiveGetter(json)
  const version = get('version')

  if (isNonEmptyString(version)) {
    return version.includes('jsonfeed.org/version/')
  }

  const items = get('items')

  // Without a version, a title and a list of items also describe a catalog or an API response.
  return isNonEmptyString(get('title')) && Array.isArray(items) && items.some(isPost)
}
