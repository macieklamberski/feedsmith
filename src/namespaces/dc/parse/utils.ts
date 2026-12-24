import { isPlainObject, trimObject } from 'trousse'
import type { DateAny, ParseMainOptions, ParseUtilPartial } from '../../../common/types.js'
import {
  parseArrayOf,
  parseDate,
  parseString,
  retrieveRdfValueNode,
} from '../../../common/utils.js'
import type { DcNs } from '../common/types.js'

export const retrieveItemOrFeed: ParseUtilPartial<
  DcNs.ItemOrFeed<DateAny>,
  ParseMainOptions<DateAny>
> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const itemOrFeed = {
    titles: parseArrayOf(value['dc:title'], (value) => parseString(retrieveRdfValueNode(value))),
    creators: parseArrayOf(value['dc:creator'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    subjects: parseArrayOf(value['dc:subject'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    descriptions: parseArrayOf(value['dc:description'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    publishers: parseArrayOf(value['dc:publisher'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    contributors: parseArrayOf(value['dc:contributor'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    dates: parseArrayOf(value['dc:date'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    types: parseArrayOf(value['dc:type'], (value) => parseString(retrieveRdfValueNode(value))),
    formats: parseArrayOf(value['dc:format'], (value) => parseString(retrieveRdfValueNode(value))),
    identifiers: parseArrayOf(value['dc:identifier'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    sources: parseArrayOf(value['dc:source'], (value) => parseString(retrieveRdfValueNode(value))),
    languages: parseArrayOf(value['dc:language'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    relations: parseArrayOf(value['dc:relation'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    coverage: parseArrayOf(value['dc:coverage'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    rights: parseArrayOf(value['dc:rights'], (value) => parseString(retrieveRdfValueNode(value))),
  }

  return trimObject(itemOrFeed)
}
