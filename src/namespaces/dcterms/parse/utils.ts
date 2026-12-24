import { isPlainObject, trimObject } from 'trousse'
import type { DateAny, ParseMainOptions, ParseUtilPartial } from '../../../common/types.js'
import {
  parseArrayOf,
  parseDate,
  parseString,
  retrieveRdfValueNode,
} from '../../../common/utils.js'
import type { DcTermsNs } from '../common/types.js'

export const retrieveItemOrFeed: ParseUtilPartial<
  DcTermsNs.ItemOrFeed<DateAny>,
  ParseMainOptions<DateAny>
> = (value, options) => {
  if (!isPlainObject(value)) {
    return
  }

  const itemOrFeed = {
    abstracts: parseArrayOf(value['dcterms:abstract'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    accessRights: parseArrayOf(value['dcterms:accessrights'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    accrualMethods: parseArrayOf(value['dcterms:accrualmethod'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    accrualPeriodicities: parseArrayOf(value['dcterms:accrualperiodicity'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    accrualPolicies: parseArrayOf(value['dcterms:accrualpolicy'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    alternatives: parseArrayOf(value['dcterms:alternative'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    audiences: parseArrayOf(value['dcterms:audience'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    available: parseArrayOf(value['dcterms:available'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    bibliographicCitations: parseArrayOf(value['dcterms:bibliographiccitation'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    conformsTo: parseArrayOf(value['dcterms:conformsto'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    contributors: parseArrayOf(value['dcterms:contributor'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    coverages: parseArrayOf(value['dcterms:coverage'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    created: parseArrayOf(value['dcterms:created'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    creators: parseArrayOf(value['dcterms:creator'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    dateAccepted: parseArrayOf(value['dcterms:dateaccepted'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    dateCopyrighted: parseArrayOf(value['dcterms:datecopyrighted'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    dates: parseArrayOf(value['dcterms:date'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    dateSubmitted: parseArrayOf(value['dcterms:datesubmitted'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    descriptions: parseArrayOf(value['dcterms:description'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    educationLevels: parseArrayOf(value['dcterms:educationlevel'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    extents: parseArrayOf(value['dcterms:extent'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    formats: parseArrayOf(value['dcterms:format'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    hasFormats: parseArrayOf(value['dcterms:hasformat'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    hasParts: parseArrayOf(value['dcterms:haspart'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    hasVersions: parseArrayOf(value['dcterms:hasversion'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    identifiers: parseArrayOf(value['dcterms:identifier'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    instructionalMethods: parseArrayOf(value['dcterms:instructionalmethod'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    isFormatOf: parseArrayOf(value['dcterms:isformatof'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    isPartOf: parseArrayOf(value['dcterms:ispartof'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    isReferencedBy: parseArrayOf(value['dcterms:isreferencedby'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    isReplacedBy: parseArrayOf(value['dcterms:isreplacedby'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    isRequiredBy: parseArrayOf(value['dcterms:isrequiredby'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    issued: parseArrayOf(value['dcterms:issued'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    isVersionOf: parseArrayOf(value['dcterms:isversionof'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    languages: parseArrayOf(value['dcterms:language'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    licenses: parseArrayOf(value['dcterms:license'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    mediators: parseArrayOf(value['dcterms:mediator'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    mediums: parseArrayOf(value['dcterms:medium'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    modified: parseArrayOf(value['dcterms:modified'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
    provenances: parseArrayOf(value['dcterms:provenance'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    publishers: parseArrayOf(value['dcterms:publisher'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    references: parseArrayOf(value['dcterms:references'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    relations: parseArrayOf(value['dcterms:relation'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    replaces: parseArrayOf(value['dcterms:replaces'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    requires: parseArrayOf(value['dcterms:requires'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    rights: parseArrayOf(value['dcterms:rights'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    rightsHolders: parseArrayOf(value['dcterms:rightsholder'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    sources: parseArrayOf(value['dcterms:source'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    spatials: parseArrayOf(value['dcterms:spatial'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    subjects: parseArrayOf(value['dcterms:subject'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    tableOfContents: parseArrayOf(value['dcterms:tableofcontents'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    temporals: parseArrayOf(value['dcterms:temporal'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    titles: parseArrayOf(value['dcterms:title'], (value) =>
      parseString(retrieveRdfValueNode(value)),
    ),
    types: parseArrayOf(value['dcterms:type'], (value) => parseString(retrieveRdfValueNode(value))),
    valid: parseArrayOf(value['dcterms:valid'], (value) =>
      parseDate(retrieveRdfValueNode(value), options?.parseDateFn),
    ),
  }

  return trimObject(itemOrFeed)
}
