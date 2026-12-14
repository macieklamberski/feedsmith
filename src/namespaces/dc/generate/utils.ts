import { isPlainObject, trimObject } from 'trousse'
import type { DateLike, GenerateUtil } from '../../../common/types.js'
import { generateCdataString, generateRfc3339Date, parseArrayItems } from '../../../common/utils.js'
import type { DcNs } from '../common/types.js'

export const generateItemOrFeed: GenerateUtil<DcNs.ItemOrFeed<DateLike>> = (itemOrFeed) => {
  if (!isPlainObject(itemOrFeed)) {
    return
  }

  const value = {
    'dc:title': parseArrayItems(itemOrFeed.titles, generateCdataString),
    'dc:creator': parseArrayItems(itemOrFeed.creators, generateCdataString),
    'dc:subject': parseArrayItems(itemOrFeed.subjects, generateCdataString),
    'dc:description': parseArrayItems(itemOrFeed.descriptions, generateCdataString),
    'dc:publisher': parseArrayItems(itemOrFeed.publishers, generateCdataString),
    'dc:contributor': parseArrayItems(itemOrFeed.contributors, generateCdataString),
    'dc:date': parseArrayItems(itemOrFeed.dates, generateRfc3339Date),
    'dc:type': parseArrayItems(itemOrFeed.types, generateCdataString),
    'dc:format': parseArrayItems(itemOrFeed.formats, generateCdataString),
    'dc:identifier': parseArrayItems(itemOrFeed.identifiers, generateCdataString),
    'dc:source': parseArrayItems(itemOrFeed.sources, generateCdataString),
    'dc:language': parseArrayItems(itemOrFeed.languages, generateCdataString),
    'dc:relation': parseArrayItems(itemOrFeed.relations, generateCdataString),
    'dc:coverage': parseArrayItems(itemOrFeed.coverage, generateCdataString),
    'dc:rights': parseArrayItems(itemOrFeed.rights, generateCdataString),
  }

  return trimObject(value)
}
