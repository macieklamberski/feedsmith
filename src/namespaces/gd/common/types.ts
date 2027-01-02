import type { Requirable, Strict } from '../../../common/types.js'
import type { AtomFeed } from '../../../feeds/atom/common/types.js'

// #region reference
export namespace GdNs {
  export type Image = {
    src?: string
    rel?: string
    width?: number
    height?: number
  }

  export type Person = {
    image?: Image
  }

  export type FeedLink<TDate, TStrict extends boolean = false> = {
    href?: string
    rel?: string
    readOnly?: boolean
    countHint?: number
    feed?: AtomFeed.Feed<TDate, TStrict>
  }

  export type EntryLink<TDate, TStrict extends boolean = false> = {
    href?: string
    rel?: string
    readOnly?: boolean
    entry?: AtomFeed.Entry<TDate, TStrict>
  }

  export type Comments<TDate, TStrict extends boolean = false> = {
    rel?: string
    feedLink?: FeedLink<TDate, TStrict>
  }

  export type Email<TStrict extends boolean = false> = Strict<
    {
      address: Requirable<string> // Required in spec
      displayName?: string
      label?: string
      rel?: string
      primary?: boolean
    },
    TStrict
  >

  export type ExtendedProperty<TStrict extends boolean = false> = Strict<
    {
      name: Requirable<string> // Required in spec
      value?: string
      realm?: string
      xml?: string
    },
    TStrict
  >

  export type GeoPt<TDate, TStrict extends boolean = false> = Strict<
    {
      lat: Requirable<number> // Required in spec
      lon: Requirable<number> // Required in spec
      elev?: number
      label?: string
      time?: TDate
    },
    TStrict
  >

  export type Im<TStrict extends boolean = false> = Strict<
    {
      address: Requirable<string> // Required in spec
      label?: string
      rel?: string
      protocol?: string
      primary?: boolean
    },
    TStrict
  >

  export type Money<TStrict extends boolean = false> = Strict<
    {
      amount: Requirable<number> // Required in spec
      currencyCode: Requirable<string> // Required in spec
    },
    TStrict
  >

  export type PhoneticName = {
    value?: string
    yomi?: string
  }

  export type Name = {
    givenName?: PhoneticName
    additionalName?: PhoneticName
    familyName?: PhoneticName
    namePrefix?: string
    nameSuffix?: string
    fullName?: string
  }

  export type Reminder<TDate> = {
    absoluteTime?: TDate
    method?: string
    days?: number
    hours?: number
    minutes?: number
  }

  // The time of an all-day event is a date without a time, which a Date object cannot hold.
  export type EventTime<TDate, TStrict extends boolean = false> = TStrict extends true
    ? TDate | string
    : TDate

  export type When<TDate, TStrict extends boolean = false> = Strict<
    {
      startTime: Requirable<EventTime<TDate, TStrict>> // Required in spec
      endTime?: EventTime<TDate, TStrict>
      valueString?: string
      reminders?: Array<Reminder<TDate>>
    },
    TStrict
  >

  export type Where<TDate, TStrict extends boolean = false> = {
    rel?: string
    label?: string
    valueString?: string
    entryLink?: EntryLink<TDate, TStrict>
  }

  export type Who<TDate, TStrict extends boolean = false> = {
    rel?: string
    email?: string
    valueString?: string
    attendeeStatus?: string
    attendeeType?: string
    entryLink?: EntryLink<TDate, TStrict>
  }

  export type Organization<TDate, TStrict extends boolean = false> = {
    label?: string
    rel?: string
    primary?: boolean
    orgDepartment?: string
    orgJobDescription?: string
    orgName?: PhoneticName
    orgSymbol?: string
    orgTitle?: string
    where?: Where<TDate, TStrict>
  }

  export type OriginalEvent<TDate, TStrict extends boolean = false> = Strict<
    {
      id: Requirable<string> // Required in spec
      href: Requirable<string> // Required in spec
      when: Requirable<When<TDate, TStrict>> // Required in spec
    },
    TStrict
  >

  export type PhoneNumber<TStrict extends boolean = false> = Strict<
    {
      value: Requirable<string> // Required in spec
      label?: string
      rel?: string
      uri?: string
      primary?: boolean
    },
    TStrict
  >

  export type PostalAddress<TStrict extends boolean = false> = Strict<
    {
      value: Requirable<string> // Required in spec
      label?: string
      rel?: string
      primary?: boolean
    },
    TStrict
  >

  export type Rating<TStrict extends boolean = false> = Strict<
    {
      rel?: string
      value?: number
      average?: number
      min: Requirable<number> // Required in spec
      max: Requirable<number> // Required in spec
      numRaters?: number
    },
    TStrict
  >

  export type RecurrenceException<TDate, TStrict extends boolean = false> = Strict<
    {
      specialized: Requirable<boolean> // Required in spec
      entryLink: Requirable<EntryLink<TDate, TStrict>> // Required in spec
      originalEvent: Requirable<OriginalEvent<TDate, TStrict>> // Required in spec
    },
    TStrict
  >

  export type Country = {
    value?: string
    code?: string
  }

  export type StructuredPostalAddress = {
    rel?: string
    mailClass?: string
    usage?: string
    label?: string
    primary?: boolean
    agent?: string
    housename?: string
    street?: string
    pobox?: string
    neighborhood?: string
    city?: string
    subregion?: string
    region?: string
    postcode?: string
    country?: Country
    formattedAddress?: string
  }

  export type Entry<TDate, TStrict extends boolean = false> = {
    etag?: string
    comments?: Comments<TDate, TStrict>
    deleted?: boolean
    emails?: Array<Email<TStrict>>
    eventStatus?: string
    extendedProperties?: Array<ExtendedProperty<TStrict>>
    feedLinks?: Array<FeedLink<TDate, TStrict>>
    /** @deprecated Deprecated by the GData reference in favour of GeoRSS. */
    geoPt?: GeoPt<TDate, TStrict>
    ims?: Array<Im<TStrict>>
    money?: Money<TStrict>
    name?: Name
    organizations?: Array<Organization<TDate, TStrict>>
    originalEvent?: OriginalEvent<TDate, TStrict>
    phoneNumbers?: Array<PhoneNumber<TStrict>>
    /** @deprecated Replaced by structuredPostalAddresses in GData 2.0. */
    postalAddresses?: Array<PostalAddress<TStrict>>
    rating?: Rating<TStrict>
    recurrence?: string
    recurrenceExceptions?: Array<RecurrenceException<TDate, TStrict>>
    reminders?: Array<Reminder<TDate>>
    resourceId?: string
    structuredPostalAddresses?: Array<StructuredPostalAddress>
    transparency?: string
    visibility?: string
    whens?: Array<When<TDate, TStrict>>
    wheres?: Array<Where<TDate, TStrict>>
    whos?: Array<Who<TDate, TStrict>>
  }

  export type Feed<TDate, TStrict extends boolean = false> = {
    etag?: string
    wheres?: Array<Where<TDate, TStrict>>
  }
}
// #endregion reference
