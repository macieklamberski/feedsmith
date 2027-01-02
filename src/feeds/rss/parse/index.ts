import { DetectError, MalformedError, ParseError } from '../../../common/errors.js'
import { createFeedParser } from '../../../common/parser.js'
import type { ParseMainOptions, Unreliable } from '../../../common/types.js'
import locales from '../../../locales.json' with { type: 'json' }
import type { RssFeed } from '../common/types.js'
import { detect as detectRssFeed } from '../detect/index.js'
import { stopNodes } from './config.js'
import { retrieveFeed } from './utils.js'

const parseXml = createFeedParser({ primaryNamespaces: ['rss2'], stopNodes })

export const parse = <TDate = string>(
  value: unknown,
  options?: ParseMainOptions<TDate>,
): RssFeed.Feed<TDate> => {
  if (!detectRssFeed(value)) {
    throw new DetectError(locales.errors.invalidFeedFormat)
  }

  let normalized: Unreliable

  try {
    normalized = parseXml(value)
  } catch (error) {
    throw new MalformedError(locales.errors.invalidFeedFormat, { cause: error })
  }

  const parsed = retrieveFeed(normalized, options)

  if (!parsed) {
    throw new ParseError(locales.errors.invalidFeedFormat)
  }

  return parsed as RssFeed.Feed<TDate>
}
