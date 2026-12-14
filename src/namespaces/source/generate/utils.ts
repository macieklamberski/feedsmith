import { isNonEmptyString, isPlainObject, trimObject } from 'trousse'
import type { GenerateUtil } from '../../../common/types.js'
import {
  generateBoolean,
  generateCdataString,
  generateNumber,
  generatePlainString,
  generateTextOrCdataString,
  parseArrayItems,
} from '../../../common/utils.js'
import type { SourceNs } from '../common/types.js'

export const generateAccount: GenerateUtil<SourceNs.Account> = (account) => {
  if (!isPlainObject(account)) {
    return
  }

  const value = {
    '@service': generatePlainString(account.service),
    ...generateTextOrCdataString(account.value),
  }

  return trimObject(value)
}

export const generateLikes: GenerateUtil<SourceNs.Likes> = (likes) => {
  if (!isPlainObject(likes) || !isNonEmptyString(likes.server)) {
    return
  }

  return {
    '@server': likes.server,
  }
}

export const generateArchive: GenerateUtil<SourceNs.Archive> = (archive) => {
  if (!isPlainObject(archive)) {
    return
  }

  const value = {
    'source:url': generateCdataString(archive.url),
    'source:startDay': generateCdataString(archive.startDay),
    'source:endDay': generateCdataString(archive.endDay),
    'source:filename': generateCdataString(archive.filename),
  }

  return trimObject(value)
}

export const generateSubscriptionList: GenerateUtil<SourceNs.SubscriptionList> = (
  subscriptionList,
) => {
  if (!isPlainObject(subscriptionList)) {
    return
  }

  const value = {
    '@url': generatePlainString(subscriptionList.url),
    ...generateTextOrCdataString(subscriptionList.value),
  }

  return trimObject(value)
}

export const generateInReplyTo: GenerateUtil<SourceNs.InReplyTo> = (inReplyTo) => {
  if (!isPlainObject(inReplyTo)) {
    return
  }

  const value = {
    ...generateTextOrCdataString(inReplyTo.value),
    '@isPermaLink': generateBoolean(inReplyTo.isPermaLink),
  }

  return trimObject(value)
}

export const generateComments: GenerateUtil<SourceNs.Comments> = (comments) => {
  if (!isPlainObject(comments)) {
    return
  }

  const value = {
    '@count': generateNumber(comments.count),
    '@feedUrl': generatePlainString(comments.feedUrl),
  }

  return trimObject(value)
}

export const generateFeed: GenerateUtil<SourceNs.Feed> = (feed) => {
  if (!isPlainObject(feed)) {
    return
  }

  const value = {
    'source:account': parseArrayItems(feed.accounts, generateAccount),
    'source:likes': generateLikes(feed.likes),
    'source:archive': generateArchive(feed.archive),
    'source:subscriptionList': parseArrayItems(feed.subscriptionLists, generateSubscriptionList),
    'source:cloud': generateCdataString(feed.cloud),
    'source:blogroll': generateCdataString(feed.blogroll),
    'source:self': generateCdataString(feed.self),
    'source:localTime': generateCdataString(feed.localTime),
  }

  return trimObject(value)
}

export const generateItem: GenerateUtil<SourceNs.Item> = (item) => {
  if (!isPlainObject(item)) {
    return
  }

  const value = {
    'source:markdown': generateCdataString(item.markdown),
    'source:outline': parseArrayItems(item.outlines, generateCdataString),
    'source:linkFull': generateCdataString(item.linkFull),
    'source:inReplyTo': generateInReplyTo(item.inReplyTo),
    'source:comments': generateComments(item.comments),
  }

  return trimObject(value)
}
