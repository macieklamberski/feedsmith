import { isPlainObject, trimObject } from 'trousse'
import type { ParseUtilPartial } from '../../../common/types.js'
import {
  parseSingularOf,
  parseString,
  retrieveAttributeOrText,
  retrieveText,
} from '../../../common/utils.js'
import type { ArxivNs } from '../common/types.js'

export const parsePrimaryCategory: ParseUtilPartial<ArxivNs.PrimaryCategory> = (value) => {
  const primaryCategory = {
    term: retrieveAttributeOrText(value, '@term', parseString),
    scheme: parseString(value?.['@scheme']),
    label: parseString(value?.['@label']),
  }

  return trimObject(primaryCategory)
}

export const retrieveAuthor: ParseUtilPartial<ArxivNs.Author> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const author = {
    affiliation: parseSingularOf(value['arxiv:affiliation'], (value) =>
      parseString(retrieveText(value)),
    ),
  }

  return trimObject(author)
}

export const retrieveEntry: ParseUtilPartial<ArxivNs.Entry> = (value) => {
  if (!isPlainObject(value)) {
    return
  }

  const entry = {
    comment: parseSingularOf(value['arxiv:comment'], (value) => parseString(retrieveText(value))),
    journalRef: parseSingularOf(value['arxiv:journal_ref'], (value) =>
      parseString(retrieveText(value)),
    ),
    doi: parseSingularOf(value['arxiv:doi'], (value) => parseString(retrieveText(value))),
    primaryCategory: parseSingularOf(value['arxiv:primary_category'], parsePrimaryCategory),
    announceType: parseSingularOf(value['arxiv:announce_type'], (value) =>
      parseString(retrieveText(value)),
    ),
    journalReference: parseSingularOf(value['arxiv:journal_reference'], (value) =>
      parseString(retrieveText(value)),
    ),
  }

  return trimObject(entry)
}
