import { describe, expect, it } from 'vitest'
import {
  buildLinkHref,
  linkTextDrifts,
  parseLinkHref,
  recognizeAddress,
  recognizeFullLink,
} from './richTextLink'

describe('buildLinkHref', () => {
  it('adds https:// to a web address without a protocol', () => {
    expect(buildLinkHref('web', 'www.beispiel.de')).toBe(
      'https://www.beispiel.de'
    )
    expect(buildLinkHref('web', ' beispiel.de/pfad ')).toBe(
      'https://beispiel.de/pfad'
    )
  })

  it('reads a host with a port as a web address', () => {
    expect(buildLinkHref('web', 'beispiel.de:8443/pfad')).toBe(
      'https://beispiel.de:8443/pfad'
    )
    expect(buildLinkHref('web', 'beispiel.de:8443')).toBe(
      'https://beispiel.de:8443'
    )
    expect(buildLinkHref('web', 'beispiel.de:8443?x=1')).toBe(
      'https://beispiel.de:8443?x=1'
    )
    expect(buildLinkHref('web', 'beispiel.de:8443#abschnitt')).toBe(
      'https://beispiel.de:8443#abschnitt'
    )
  })

  it('keeps a web address with http(s)', () => {
    expect(buildLinkHref('web', 'http://beispiel.de')).toBe(
      'http://beispiel.de'
    )
  })

  it('rejects web input that is no web address', () => {
    expect(buildLinkHref('web', 'beispiel')).toBeNull()
    expect(buildLinkHref('web', 'mailto:name@beispiel.de')).toBeNull()
    expect(buildLinkHref('web', 'javascript:alert(1)')).toBeNull()
    expect(buildLinkHref('web', '')).toBeNull()
  })

  it('builds mailto: links from e-mail addresses', () => {
    expect(buildLinkHref('email', 'name@beispiel.de')).toBe(
      'mailto:name@beispiel.de'
    )
    expect(buildLinkHref('email', 'name@beispiel')).toBeNull()
    expect(buildLinkHref('email', 'name beispiel.de')).toBeNull()
  })

  it('builds tel: links with digits only', () => {
    expect(buildLinkHref('phone', '+49 123 / 45-67')).toBe('tel:+491234567')
    expect(buildLinkHref('phone', '0123 456789')).toBe('tel:0123456789')
  })

  it('drops the (0) of international numbers', () => {
    expect(buildLinkHref('phone', '+49 (0)123 456')).toBe('tel:+49123456')
  })

  it('rejects phone input with letters or too few digits', () => {
    expect(buildLinkHref('phone', '0123 ABC')).toBeNull()
    expect(buildLinkHref('phone', '12')).toBeNull()
  })
})

describe('parseLinkHref', () => {
  it('splits stored hrefs into kind and address', () => {
    expect(parseLinkHref('mailto:name@beispiel.de')).toEqual({
      kind: 'email',
      value: 'name@beispiel.de',
    })
    expect(parseLinkHref('tel:+49123')).toEqual({
      kind: 'phone',
      value: '+49123',
    })
    expect(parseLinkHref('https://beispiel.de')).toEqual({
      kind: 'web',
      value: 'https://beispiel.de',
    })
  })
})

describe('recognizeFullLink', () => {
  it('recognizes pasted links with their prefix', () => {
    expect(recognizeFullLink(' mailto:name@beispiel.de')).toEqual({
      kind: 'email',
      value: 'name@beispiel.de',
    })
    expect(recognizeFullLink('https://beispiel.de')?.kind).toBe('web')
  })

  it('leaves plain input alone', () => {
    expect(recognizeFullLink('name@beispiel.de')).toBeNull()
    expect(recognizeFullLink('www.beispiel.de')).toBeNull()
  })
})

describe('recognizeAddress', () => {
  it('reads addresses from plain text', () => {
    expect(recognizeAddress('name@beispiel.de')?.kind).toBe('email')
    expect(recognizeAddress('+49 123 456789')?.kind).toBe('phone')
    expect(recognizeAddress('www.beispiel.de')?.kind).toBe('web')
  })

  it('ignores ordinary words', () => {
    expect(recognizeAddress('Schreib uns')).toBeNull()
    expect(recognizeAddress('2024')).toBeNull()
    expect(recognizeAddress('')).toBeNull()
  })
})

describe('linkTextDrifts', () => {
  it('flags a text showing another address than the link', () => {
    expect(linkTextDrifts('alt@beispiel.de', 'mailto:neu@beispiel.de')).toBe(
      true
    )
    expect(linkTextDrifts('www.alt.de', 'https://www.neu.de')).toBe(true)
  })

  it('compares web paths case-sensitively', () => {
    expect(
      linkTextDrifts('beispiel.de/Spenden', 'https://beispiel.de/spenden')
    ).toBe(true)
    expect(
      linkTextDrifts(
        'WWW.Beispiel.de/spenden',
        'https://www.beispiel.de/spenden'
      )
    ).toBe(false)
  })

  it('accepts a text that matches the link', () => {
    expect(linkTextDrifts('Name@Beispiel.de', 'mailto:name@beispiel.de')).toBe(
      false
    )
    expect(linkTextDrifts('www.beispiel.de', 'https://www.beispiel.de/')).toBe(
      false
    )
  })

  it('ignores texts that are no address, or a missing link', () => {
    expect(linkTextDrifts('Schreib uns', 'mailto:name@beispiel.de')).toBe(false)
    expect(linkTextDrifts('alt@beispiel.de', null)).toBe(false)
  })
})
