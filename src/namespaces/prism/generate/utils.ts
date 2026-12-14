import { isPlainObject, trimObject } from 'trousse'
import type { DateLike, GenerateUtil } from '../../../common/types.js'
import {
  generateCdataString,
  generateNumber,
  generatePlainString,
  generateRfc3339Date,
  generateTextOrCdataString,
  parseArrayItems,
} from '../../../common/utils.js'
import type { PrismNs } from '../common/types.js'

export const generateOriginPlatform: GenerateUtil<string> = (originPlatform) => {
  const value = {
    '@platform': generatePlainString(originPlatform),
  }

  return trimObject(value)
}

export const generatePlatformString: GenerateUtil<PrismNs.PlatformValue<string>> = (
  platformValue,
) => {
  if (!isPlainObject(platformValue)) {
    return
  }

  const value = {
    ...generateTextOrCdataString(platformValue.value),
    '@platform': generatePlainString(platformValue.platform),
  }

  return trimObject(value)
}

export const generatePlatformDate: GenerateUtil<PrismNs.PlatformValue<DateLike>> = (
  platformValue,
) => {
  if (!isPlainObject(platformValue)) {
    return
  }

  const value = {
    '#text': generateRfc3339Date(platformValue.value),
    '@platform': generatePlainString(platformValue.platform),
  }

  return trimObject(value)
}

export const generateRating: GenerateUtil<PrismNs.Rating> = (rating) => {
  if (!isPlainObject(rating)) {
    return
  }

  const value = {
    ...generateTextOrCdataString(rating.value),
    '@ratingSystem': generatePlainString(rating.ratingSystem),
  }

  return trimObject(value)
}

export const generateItemOrFeed: GenerateUtil<PrismNs.ItemOrFeed<DateLike>> = (itemOrFeed) => {
  if (!isPlainObject(itemOrFeed)) {
    return
  }

  const value = {
    'prism:publicationName': generateCdataString(itemOrFeed.publicationName),
    'prism:issn': generateCdataString(itemOrFeed.issn),
    'prism:eIssn': generateCdataString(itemOrFeed.eIssn),
    'prism:isbn': parseArrayItems(itemOrFeed.isbns, generateCdataString),
    'prism:issueIdentifier': generateCdataString(itemOrFeed.issueIdentifier),
    'prism:issueName': generateCdataString(itemOrFeed.issueName),
    'prism:issueTeaser': generatePlatformString(itemOrFeed.issueTeaser),
    'prism:issueType': generateCdataString(itemOrFeed.issueType),
    'prism:doi': generateCdataString(itemOrFeed.doi),
    'prism:volume': generateCdataString(itemOrFeed.volume),
    'prism:number': generateCdataString(itemOrFeed.number),
    'prism:edition': generateCdataString(itemOrFeed.edition),
    'prism:aggregateIssueNumber': generateNumber(itemOrFeed.aggregateIssueNumber),
    'prism:aggregationType': generateCdataString(itemOrFeed.aggregationType),
    'prism:coverDate': generateRfc3339Date(itemOrFeed.coverDate),
    'prism:coverDisplayDate': generateCdataString(itemOrFeed.coverDisplayDate),
    'prism:publicationDate': parseArrayItems(itemOrFeed.publicationDates, generatePlatformDate),
    'prism:publicationDisplayDate': parseArrayItems(
      itemOrFeed.publicationDisplayDates,
      generatePlatformString,
    ),
    'prism:creationDate': generateRfc3339Date(itemOrFeed.creationDate),
    'prism:modificationDate': generateRfc3339Date(itemOrFeed.modificationDate),
    'prism:dateReceived': generateRfc3339Date(itemOrFeed.dateReceived),
    'prism:onSaleDate': parseArrayItems(itemOrFeed.onSaleDates, generatePlatformDate),
    'prism:onSaleDay': parseArrayItems(itemOrFeed.onSaleDays, generatePlatformString),
    'prism:offSaleDate': parseArrayItems(itemOrFeed.offSaleDates, generatePlatformDate),
    'prism:killDate': generatePlatformDate(itemOrFeed.killDate),
    'prism:copyrightYear': parseArrayItems(itemOrFeed.copyrightYears, generateCdataString),
    'prism:contentType': generateCdataString(itemOrFeed.contentType),
    'prism:alternateTitle': parseArrayItems(itemOrFeed.alternateTitles, generatePlatformString),
    'prism:subtitle': parseArrayItems(itemOrFeed.subtitles, generateCdataString),
    'prism:teaser': parseArrayItems(itemOrFeed.teasers, generatePlatformString),
    'prism:keyword': parseArrayItems(itemOrFeed.keywords, generateCdataString),
    'prism:seriesTitle': generateCdataString(itemOrFeed.seriesTitle),
    'prism:seriesNumber': generateNumber(itemOrFeed.seriesNumber),
    'prism:bookEdition': parseArrayItems(itemOrFeed.bookEditions, generateCdataString),
    'prism:nationalCatalogNumber': generateCdataString(itemOrFeed.nationalCatalogNumber),
    'prism:productCode': parseArrayItems(itemOrFeed.productCodes, generateCdataString),
    'prism:uspsNumber': generateCdataString(itemOrFeed.uspsNumber),
    'prism:publishingFrequency': generateCdataString(itemOrFeed.publishingFrequency),
    'prism:channel': parseArrayItems(itemOrFeed.channels, generateCdataString),
    'prism:subchannel1': generateCdataString(itemOrFeed.subchannel1),
    'prism:subchannel2': generateCdataString(itemOrFeed.subchannel2),
    'prism:subchannel3': generateCdataString(itemOrFeed.subchannel3),
    'prism:subchannel4': generateCdataString(itemOrFeed.subchannel4),
    'prism:section': generateCdataString(itemOrFeed.section),
    'prism:subsection1': generateCdataString(itemOrFeed.subsection1),
    'prism:subsection2': generateCdataString(itemOrFeed.subsection2),
    'prism:subsection3': generateCdataString(itemOrFeed.subsection3),
    'prism:subsection4': generateCdataString(itemOrFeed.subsection4),
    'prism:startingPage': generateCdataString(itemOrFeed.startingPage),
    'prism:endingPage': generateCdataString(itemOrFeed.endingPage),
    'prism:pageRange': generateCdataString(itemOrFeed.pageRange),
    'prism:pageCount': generateNumber(itemOrFeed.pageCount),
    'prism:pageProgressionDirection': generateCdataString(itemOrFeed.pageProgressionDirection),
    'prism:samplePageRange': generateCdataString(itemOrFeed.samplePageRange),
    'prism:corporateEntity': parseArrayItems(itemOrFeed.corporateEntities, generateCdataString),
    'prism:distributor': generateCdataString(itemOrFeed.distributor),
    'prism:sellingAgency': parseArrayItems(itemOrFeed.sellingAgencies, generateCdataString),
    'prism:organization': parseArrayItems(itemOrFeed.organizations, generateCdataString),
    'prism:person': parseArrayItems(itemOrFeed.persons, generateCdataString),
    'prism:platform': parseArrayItems(itemOrFeed.platforms, generateCdataString),
    'prism:originPlatform': parseArrayItems(itemOrFeed.originPlatforms, generateOriginPlatform),
    'prism:device': generateCdataString(itemOrFeed.device),
    'prism:complianceProfile': generateCdataString(itemOrFeed.complianceProfile),
    'prism:blogTitle': generateCdataString(itemOrFeed.blogTitle),
    'prism:blogURL': generateCdataString(itemOrFeed.blogURL),
    'prism:link': parseArrayItems(itemOrFeed.links, generateCdataString),
    'prism:url': parseArrayItems(itemOrFeed.urls, generatePlatformString),
    'prism:wordCount': generateNumber(itemOrFeed.wordCount),
    'prism:byteCount': generateNumber(itemOrFeed.byteCount),
    'prism:rating': parseArrayItems(itemOrFeed.ratings, generateRating),
    'prism:timePeriod': generateCdataString(itemOrFeed.timePeriod),
    'prism:versionIdentifier': generateCdataString(itemOrFeed.versionIdentifier),
    'prism:ticker': parseArrayItems(itemOrFeed.tickers, generateCdataString),
    'prism:academicField': parseArrayItems(itemOrFeed.academicFields, generateCdataString),
    'prism:event': parseArrayItems(itemOrFeed.events, generateCdataString),
    'prism:genre': parseArrayItems(itemOrFeed.genres, generateCdataString),
    'prism:industry': parseArrayItems(itemOrFeed.industries, generateCdataString),
    'prism:location': parseArrayItems(itemOrFeed.locations, generateCdataString),
    'prism:object': parseArrayItems(itemOrFeed.objects, generateCdataString),
    'prism:profession': generateCdataString(itemOrFeed.profession),
    'prism:sport': generateCdataString(itemOrFeed.sport),
    'prism:hasAlternative': parseArrayItems(itemOrFeed.hasAlternatives, generateCdataString),
    'prism:hasCorrection': parseArrayItems(itemOrFeed.hasCorrections, generatePlatformString),
    'prism:hasTranslation': parseArrayItems(itemOrFeed.hasTranslations, generateCdataString),
    'prism:isAlternativeOf': parseArrayItems(itemOrFeed.isAlternativeOf, generateCdataString),
    'prism:isCorrectionOf': parseArrayItems(itemOrFeed.isCorrectionOf, generateCdataString),
    'prism:isTranslationOf': generateCdataString(itemOrFeed.isTranslationOf),
    'prism:supplementTitle': parseArrayItems(itemOrFeed.supplementTitles, generateCdataString),
    'prism:supplementDisplayID': generateCdataString(itemOrFeed.supplementDisplayID),
    'prism:supplementStartingPage': generateCdataString(itemOrFeed.supplementStartingPage),
    'prism:embargoDate': generateRfc3339Date(itemOrFeed.embargoDate),
    'prism:copyright': generateCdataString(itemOrFeed.copyright),
    'prism:expirationDate': generateRfc3339Date(itemOrFeed.expirationDate),
    'prism:rightsAgent': generateCdataString(itemOrFeed.rightsAgent),
    'prism:category': generateCdataString(itemOrFeed.category),
    'prism:hasFormat': parseArrayItems(itemOrFeed.hasFormats, generateCdataString),
    'prism:hasPart': parseArrayItems(itemOrFeed.hasParts, generateCdataString),
    'prism:hasPreviousVersion': generateCdataString(itemOrFeed.hasPreviousVersion),
    'prism:isFormatOf': generateCdataString(itemOrFeed.isFormatOf),
    'prism:isPartOf': generateCdataString(itemOrFeed.isPartOf),
    'prism:isReferencedBy': generateCdataString(itemOrFeed.isReferencedBy),
    'prism:isRequiredBy': generateCdataString(itemOrFeed.isRequiredBy),
    'prism:isVersionOf': generateCdataString(itemOrFeed.isVersionOf),
    'prism:objectTitle': parseArrayItems(itemOrFeed.objectTitles, generateCdataString),
    'prism:receptionDate': generateRfc3339Date(itemOrFeed.receptionDate),
    'prism:references': parseArrayItems(itemOrFeed.references, generateCdataString),
    'prism:requires': generateCdataString(itemOrFeed.requires),
  }

  return trimObject(value)
}
