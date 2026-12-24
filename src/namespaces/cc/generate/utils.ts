import { isPlainObject, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import { generateCdataString } from '../../../common/utils.js'
import type { CcNs } from '../common/types.js'

export const generateItemOrFeed: GenerateUtil<CcNs.ItemOrFeed> = (itemOrFeed) => {
  if (!isPlainObject(itemOrFeed)) {
    return
  }

  const value = {
    'cc:license': generateCdataString(itemOrFeed.license),
    'cc:morePermissions': generateCdataString(itemOrFeed.morePermissions),
    'cc:attributionName': generateCdataString(itemOrFeed.attributionName),
    'cc:attributionURL': generateCdataString(itemOrFeed.attributionURL),
    'cc:useGuidelines': generateCdataString(itemOrFeed.useGuidelines),
    'cc:permits': generateCdataString(itemOrFeed.permits),
    'cc:requires': generateCdataString(itemOrFeed.requires),
    'cc:prohibits': generateCdataString(itemOrFeed.prohibits),
    'cc:jurisdiction': generateCdataString(itemOrFeed.jurisdiction),
    'cc:legalcode': generateCdataString(itemOrFeed.legalcode),
    'cc:deprecatedOn': generateCdataString(itemOrFeed.deprecatedOn),
  }

  return trimObject(value)
}
