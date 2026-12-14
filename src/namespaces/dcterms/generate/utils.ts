import { isPlainObject, trimObject } from 'trousse'
import type { DateLike, GenerateUtil } from '../../../common/types.js'
import { generateCdataString, generateRfc3339Date, parseArrayItems } from '../../../common/utils.js'
import type { DcTermsNs } from '../common/types.js'

export const generateItemOrFeed: GenerateUtil<DcTermsNs.ItemOrFeed<DateLike>> = (itemOrFeed) => {
  if (!isPlainObject(itemOrFeed)) {
    return
  }

  const value = {
    'dcterms:abstract': parseArrayItems(itemOrFeed.abstracts, generateCdataString),
    'dcterms:accessRights': parseArrayItems(itemOrFeed.accessRights, generateCdataString),
    'dcterms:accrualMethod': parseArrayItems(itemOrFeed.accrualMethods, generateCdataString),
    'dcterms:accrualPeriodicity': parseArrayItems(
      itemOrFeed.accrualPeriodicities,
      generateCdataString,
    ),
    'dcterms:accrualPolicy': parseArrayItems(itemOrFeed.accrualPolicies, generateCdataString),
    'dcterms:alternative': parseArrayItems(itemOrFeed.alternatives, generateCdataString),
    'dcterms:audience': parseArrayItems(itemOrFeed.audiences, generateCdataString),
    'dcterms:available': parseArrayItems(itemOrFeed.available, generateRfc3339Date),
    'dcterms:bibliographicCitation': parseArrayItems(
      itemOrFeed.bibliographicCitations,
      generateCdataString,
    ),
    'dcterms:conformsTo': parseArrayItems(itemOrFeed.conformsTo, generateCdataString),
    'dcterms:contributor': parseArrayItems(itemOrFeed.contributors, generateCdataString),
    'dcterms:coverage': parseArrayItems(itemOrFeed.coverages, generateCdataString),
    'dcterms:created': parseArrayItems(itemOrFeed.created, generateRfc3339Date),
    'dcterms:creator': parseArrayItems(itemOrFeed.creators, generateCdataString),
    'dcterms:dateAccepted': parseArrayItems(itemOrFeed.dateAccepted, generateRfc3339Date),
    'dcterms:dateCopyrighted': parseArrayItems(itemOrFeed.dateCopyrighted, generateRfc3339Date),
    'dcterms:date': parseArrayItems(itemOrFeed.dates, generateRfc3339Date),
    'dcterms:dateSubmitted': parseArrayItems(itemOrFeed.dateSubmitted, generateRfc3339Date),
    'dcterms:description': parseArrayItems(itemOrFeed.descriptions, generateCdataString),
    'dcterms:educationLevel': parseArrayItems(itemOrFeed.educationLevels, generateCdataString),
    'dcterms:extent': parseArrayItems(itemOrFeed.extents, generateCdataString),
    'dcterms:format': parseArrayItems(itemOrFeed.formats, generateCdataString),
    'dcterms:hasFormat': parseArrayItems(itemOrFeed.hasFormats, generateCdataString),
    'dcterms:hasPart': parseArrayItems(itemOrFeed.hasParts, generateCdataString),
    'dcterms:hasVersion': parseArrayItems(itemOrFeed.hasVersions, generateCdataString),
    'dcterms:identifier': parseArrayItems(itemOrFeed.identifiers, generateCdataString),
    'dcterms:instructionalMethod': parseArrayItems(
      itemOrFeed.instructionalMethods,
      generateCdataString,
    ),
    'dcterms:isFormatOf': parseArrayItems(itemOrFeed.isFormatOf, generateCdataString),
    'dcterms:isPartOf': parseArrayItems(itemOrFeed.isPartOf, generateCdataString),
    'dcterms:isReferencedBy': parseArrayItems(itemOrFeed.isReferencedBy, generateCdataString),
    'dcterms:isReplacedBy': parseArrayItems(itemOrFeed.isReplacedBy, generateCdataString),
    'dcterms:isRequiredBy': parseArrayItems(itemOrFeed.isRequiredBy, generateCdataString),
    'dcterms:issued': parseArrayItems(itemOrFeed.issued, generateRfc3339Date),
    'dcterms:isVersionOf': parseArrayItems(itemOrFeed.isVersionOf, generateCdataString),
    'dcterms:language': parseArrayItems(itemOrFeed.languages, generateCdataString),
    'dcterms:license': parseArrayItems(itemOrFeed.licenses, generateCdataString),
    'dcterms:mediator': parseArrayItems(itemOrFeed.mediators, generateCdataString),
    'dcterms:medium': parseArrayItems(itemOrFeed.mediums, generateCdataString),
    'dcterms:modified': parseArrayItems(itemOrFeed.modified, generateRfc3339Date),
    'dcterms:provenance': parseArrayItems(itemOrFeed.provenances, generateCdataString),
    'dcterms:publisher': parseArrayItems(itemOrFeed.publishers, generateCdataString),
    'dcterms:references': parseArrayItems(itemOrFeed.references, generateCdataString),
    'dcterms:relation': parseArrayItems(itemOrFeed.relations, generateCdataString),
    'dcterms:replaces': parseArrayItems(itemOrFeed.replaces, generateCdataString),
    'dcterms:requires': parseArrayItems(itemOrFeed.requires, generateCdataString),
    'dcterms:rights': parseArrayItems(itemOrFeed.rights, generateCdataString),
    'dcterms:rightsHolder': parseArrayItems(itemOrFeed.rightsHolders, generateCdataString),
    'dcterms:source': parseArrayItems(itemOrFeed.sources, generateCdataString),
    'dcterms:spatial': parseArrayItems(itemOrFeed.spatials, generateCdataString),
    'dcterms:subject': parseArrayItems(itemOrFeed.subjects, generateCdataString),
    'dcterms:tableOfContents': parseArrayItems(itemOrFeed.tableOfContents, generateCdataString),
    'dcterms:temporal': parseArrayItems(itemOrFeed.temporals, generateCdataString),
    'dcterms:title': parseArrayItems(itemOrFeed.titles, generateCdataString),
    'dcterms:type': parseArrayItems(itemOrFeed.types, generateCdataString),
    'dcterms:valid': parseArrayItems(itemOrFeed.valid, generateRfc3339Date),
  }

  return trimObject(value)
}
