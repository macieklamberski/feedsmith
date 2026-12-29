import type { Requirable, Strict } from '../../../common/types.js'

// #region reference
export namespace CbNs {
  export type Resource = {
    title?: string
    link?: string
    description?: string
  }

  export type Role = {
    jobTitle?: string
    affiliation?: string
    /** @deprecated RSS-CB 1.0 syntax. Replaced by affiliation in RSS-CB 1.1. */
    body?: string
  }

  export type Person = {
    /** @deprecated Defined by RSS-CB 1.0 and 1.1 only. */
    type?: string
    givenName?: string
    surname?: string
    personalTitle?: string
    nameAsWritten?: string
    role?: Role
  }

  export type Event<TDate, TStrict extends boolean = false> = Strict<
    {
      simpleTitle: Requirable<string> // Required in spec
      occurrenceDate: Requirable<TDate> // Required in spec
      institutionAbbrev?: string
      audience?: string
      keywords?: Array<string>
      resources?: Array<Resource>
      persons?: Array<Person>
      venue?: string
      locationAsWritten?: string
      locationCountry?: string
      locationState?: string
      locationCity?: string
      eventDateEnd?: TDate
    },
    TStrict
  >

  export type News<TDate, TStrict extends boolean = false> = Strict<
    {
      simpleTitle: Requirable<string> // Required in spec
      occurrenceDate: Requirable<TDate> // Required in spec
      institutionAbbrev?: string
      keywords?: Array<string>
      resources?: Array<Resource>
      persons?: Array<Person>
    },
    TStrict
  >

  export type Paper<TDate, TStrict extends boolean = false> = Strict<
    {
      simpleTitle: Requirable<string> // Required in spec
      occurrenceDate?: TDate
      institutionAbbrev?: string
      keywords?: Array<string>
      resources?: Array<Resource>
      persons?: Array<Person>
      bylines?: Array<string>
      publicationDate?: string
      publication?: string
      issue?: string
      jelCodes?: Array<string>
    },
    TStrict
  >

  export type Speech<TDate, TStrict extends boolean = false> = Strict<
    {
      simpleTitle: Requirable<string> // Required in spec
      occurrenceDate: Requirable<TDate> // Required in spec
      institutionAbbrev?: string
      audience?: string
      keywords?: Array<string>
      resources?: Array<Resource>
      persons?: Array<Person>
      venue?: string
      locationAsWritten?: string
      locationCountry?: string
      locationState?: string
      locationCity?: string
    },
    TStrict
  >

  export type Value = {
    value?: number
    frequency?: string
    decimals?: number
    unitMult?: number
    units?: string
  }

  export type Observation<TStrict extends boolean = false> = Strict<
    {
      value: Requirable<number> // Required in spec
      unit: Requirable<string> // Required in spec
      unitMult?: number
      decimals?: number
    },
    TStrict
  >

  export type ObservationPeriod<TStrict extends boolean = false> = Strict<
    {
      frequency: Requirable<string> // Required in spec
      period: Requirable<string> // Required in spec
    },
    TStrict
  >

  export type ExchangeRate<TStrict extends boolean = false> = Strict<
    {
      /** @deprecated RSS-CB 1.0 and 1.1 syntax. RSS-CB 1.2 uses observation and observationPeriod. */
      value?: Value
      observation: Requirable<Observation<TStrict>> // Required in spec
      baseCurrency: Requirable<string> // Required in spec
      /** @deprecated RSS-CB 1.0 and 1.1 syntax. RSS-CB 1.2 uses observation.unitMult. */
      baseCurrencyUnitMult?: number
      targetCurrency: Requirable<string> // Required in spec
      rateType: Requirable<string> // Required in spec
      observationPeriod: Requirable<ObservationPeriod<TStrict>> // Required in spec
    },
    TStrict
  >

  export type InterestRate<TStrict extends boolean = false> = Strict<
    {
      /** @deprecated RSS-CB 1.0 and 1.1 syntax. RSS-CB 1.2 uses observation and observationPeriod. */
      value?: Value
      observation: Requirable<Observation<TStrict>> // Required in spec
      rateName: Requirable<string> // Required in spec
      rateType: Requirable<string> // Required in spec
      observationPeriod: Requirable<ObservationPeriod<TStrict>> // Required in spec
    },
    TStrict
  >

  export type Transaction<TStrict extends boolean = false> = Strict<
    {
      /** @deprecated RSS-CB 1.0 and 1.1 syntax. RSS-CB 1.2 uses observation and observationPeriod. */
      value?: Value
      observation: Requirable<Observation<TStrict>> // Required in spec
      transactionName: Requirable<string> // Required in spec
      transactionType: Requirable<string> // Required in spec
      observationPeriod: Requirable<ObservationPeriod<TStrict>> // Required in spec
      transactionTerm?: string
    },
    TStrict
  >

  export type OtherStatistic<TStrict extends boolean = false> = Strict<
    {
      /** @deprecated RSS-CB 1.0 and 1.1 syntax. RSS-CB 1.2 uses observation and observationPeriod. */
      value?: Value
      observation: Requirable<Observation<TStrict>> // Required in spec
      /** @deprecated Defined by an early revision of RSS-CB 1.1 only. */
      publicationDate?: string
      topic: Requirable<string> // Required in spec
      coverage: Requirable<string> // Required in spec
      observationPeriod: Requirable<ObservationPeriod<TStrict>> // Required in spec
      dataType?: string
    },
    TStrict
  >

  export type Statistics<TStrict extends boolean = false> = Strict<
    {
      country: Requirable<string> // Required in spec
      institutionAbbrev: Requirable<string> // Required in spec
      exchangeRate?: ExchangeRate<TStrict>
      interestRate?: InterestRate<TStrict>
      transaction?: Transaction<TStrict>
      otherStatistic?: OtherStatistic<TStrict>
    },
    TStrict
  >

  export type Feed = {
    /** @deprecated RSS-CB 1.0 syntax. RSS-CB 1.1 and 1.2 define custom on an item only. */
    custom?: string
  }

  export type Item<TDate, TStrict extends boolean = false> = {
    event?: Event<TDate, TStrict>
    news?: News<TDate, TStrict>
    paper?: Paper<TDate, TStrict>
    speech?: Speech<TDate, TStrict>
    statistics?: Statistics<TStrict>
    custom?: string
  }
}
// #endregion reference
