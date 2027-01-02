import { describe, expect, it } from 'bun:test'
import {
  parseCategory,
  parseCloud,
  parseEnclosure,
  parseFeed,
  parseGuid,
  parseImage,
  parseItem,
  parsePerson,
  parseSkipDays,
  parseSkipHours,
  parseSource,
  parseTextInput,
  retrieveFeed,
  retrieveImage,
  retrieveItems,
  retrieveTextInput,
  stripMailto,
} from './utils.js'

describe('stripMailto', () => {
  it('should strip mailto: prefix', () => {
    const value = 'mailto:john@example.com'
    const expected = 'john@example.com'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should strip mailto: prefix case-insensitively', () => {
    const value = 'MAILTO:john@example.com'
    const expected = 'john@example.com'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should strip query string when mailto: prefix is present', () => {
    const value = 'mailto:john@example.com?subject=feedback'
    const expected = 'john@example.com'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should not strip query string when mailto: prefix is absent', () => {
    const value = 'john@example.com?subject=feedback'
    const expected = 'john@example.com?subject=feedback'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should return value unchanged when no mailto: prefix', () => {
    const value = 'john@example.com'
    const expected = 'john@example.com'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should return non-email string unchanged', () => {
    const value = 'John Doe'
    const expected = 'John Doe'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should keep a query string that a line break follows', () => {
    const value = 'mailto:john@example.com?subject=feedback\nJohn Doe'
    const expected = 'john@example.com?subject=feedback\nJohn Doe'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should strip a query string on the last line', () => {
    const value = 'mailto:John Doe\njohn@example.com?subject=feedback'
    const expected = 'John Doe\njohn@example.com'

    expect(stripMailto(value)).toBe(expected)
  })

  it('should treat a carriage return as a line break before the query string', () => {
    const value = 'mailto:John Doe?\rjohn@example.com?subject=feedback'
    const expected = 'John Doe?\rjohn@example.com'

    expect(stripMailto(value)).toBe(expected)
  })
})

describe('parsePerson', () => {
  describe('name only', () => {
    it('should parse plain name string', () => {
      const value = 'John Doe'
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse name via #text object', () => {
      const value = { '#text': 'John Doe' }
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse name via nested name object', () => {
      const value = { name: { '#text': 'John Doe' } }
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should coerce number value to name', () => {
      const value = { '#text': 123 }
      const expected = { name: '123' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should decode HTML entities in name', () => {
      const value = { '#text': 'John &amp; Jane' }
      const expected = { name: 'John & Jane' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should handle CDATA in name', () => {
      const value = { '#text': '<![CDATA[John Doe]]>' }
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse accented characters in name', () => {
      const value = 'José García'
      const expected = { name: 'José García' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse CJK characters in name', () => {
      const value = '田中太郎'
      const expected = { name: '田中太郎' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should use first element when value is an array', () => {
      const value = ['John Doe', 'Jane Smith']
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })
  })

  describe('email only', () => {
    it('should parse bare email address', () => {
      const value = 'john@example.com'
      const expected = { email: 'john@example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip mailto: prefix', () => {
      const value = 'mailto:john@example.com'
      const expected = { email: 'john@example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip MAILTO: prefix (case-insensitive)', () => {
      const value = 'MAILTO:john@example.com'
      const expected = { email: 'john@example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip mailto: query string parameters', () => {
      const value = 'mailto:john@example.com?subject=feedback'
      const expected = { email: 'john@example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse an email whose domain starts with a dot', () => {
      const value = 'john@.example.com'
      const expected = { email: 'john@.example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse a long run of question marks before a line break in linear time', () => {
      const value = `mailto:${'?'.repeat(100000)}\nJohn Doe`
      const expected = { name: value }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse a long dotted value holding a second @ as a name in linear time', () => {
      const value = `john@example${'.com'.repeat(100000)}.@..com`
      const expected = { name: value }

      expect(parsePerson(value)).toEqual(expected)
    })
  })

  describe('url only', () => {
    it('should parse http URL', () => {
      const value = 'http://example.com'
      const expected = { link: 'http://example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse https URL', () => {
      const value = 'https://example.com/~john'
      const expected = { link: 'https://example.com/~john' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse www URL', () => {
      const value = 'www.example.com'
      const expected = { link: 'www.example.com' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse URL containing @ (Mastodon)', () => {
      const value = 'https://example.com/@user'
      const expected = { link: 'https://example.com/@user' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse URL containing @ (Medium)', () => {
      const value = 'https://example.com/@author'
      const expected = { link: 'https://example.com/@author' }

      expect(parsePerson(value)).toEqual(expected)
    })
  })

  describe('invalid inputs', () => {
    it('should return undefined for empty string', () => {
      expect(parsePerson('')).toBeUndefined()
    })

    it('should return undefined for whitespace only', () => {
      expect(parsePerson('   ')).toBeUndefined()
    })

    it('should return undefined for undefined', () => {
      expect(parsePerson(undefined)).toBeUndefined()
    })

    it('should return undefined for null', () => {
      expect(parsePerson(null)).toBeUndefined()
    })

    it('should return undefined for empty object', () => {
      expect(parsePerson({})).toBeUndefined()
    })
  })

  describe('bracket decomposition', () => {
    describe('email (name) — RSS spec format', () => {
      it('should parse standard format', () => {
        const value = 'john@example.com (John Doe)'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse international characters in bracketed name', () => {
        const value = 'taro@example.com (田中太郎)'
        const expected = {
          email: 'taro@example.com',
          name: '田中太郎',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse accented characters in bracketed name', () => {
        const value = 'jdasilva@example.br (João da Silva)'
        const expected = {
          email: 'jdasilva@example.br',
          name: 'João da Silva',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should handle email with plus addressing', () => {
        const value = 'me+spam@example.com (Editor)'
        const expected = {
          email: 'me+spam@example.com',
          name: 'Editor',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('name (email) — common format', () => {
      it('should parse parentheses', () => {
        const value = 'John Doe (john@example.com)'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse square brackets', () => {
        const value = 'John Doe [john@example.com]'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse angle brackets', () => {
        const value = 'John Doe <john@example.com>'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should strip mailto: prefix inside brackets', () => {
        const value = 'John Doe (mailto:john@example.com)'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should strip mailto: query string inside brackets', () => {
        const value = 'John Doe (mailto:john@example.com?subject=feedback)'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('name + URL', () => {
      it('should parse parentheses', () => {
        const value = 'John Doe (https://example.com)'
        const expected = {
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse square brackets', () => {
        const value = 'John Doe [https://example.com]'
        const expected = {
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse angle brackets', () => {
        const value = 'John Doe <https://example.com>'
        const expected = {
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse URL containing @ in brackets', () => {
        const value = 'John Doe (https://example.com/@johndoe)'
        const expected = {
          name: 'John Doe',
          link: 'https://example.com/@johndoe',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('email + URL', () => {
      it('should parse parentheses', () => {
        const value = 'john@example.com (https://example.com)'
        const expected = {
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse square brackets', () => {
        const value = 'john@example.com [https://example.com]'
        const expected = {
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse angle brackets', () => {
        const value = 'john@example.com <https://example.com>'
        const expected = {
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('email + name in alternative brackets', () => {
      it('should parse square brackets', () => {
        const value = 'john@example.com [John Doe]'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse angle brackets', () => {
        const value = 'john@example.com <John Doe>'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('all three components', () => {
      it('should parse name <email> (url)', () => {
        const value = 'John Doe <john@example.com> (https://example.com)'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse name (email) [url]', () => {
        const value = 'John Doe (john@example.com) [https://example.com]'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse email (name) [url]', () => {
        const value = 'john@example.com (John Doe) [https://example.com]'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse email [name] (url)', () => {
        const value = 'john@example.com [John Doe] (https://example.com)'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse <email> (name) [url]', () => {
        const value = '<john@example.com> (John Doe) [https://example.com]'
        const expected = {
          email: 'john@example.com',
          name: 'John Doe',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse <email> [url] (name)', () => {
        const value = '<john@example.com> [https://example.com] (John Doe)'
        const expected = {
          email: 'john@example.com',
          link: 'https://example.com',
          name: 'John Doe',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse name <email> [url]', () => {
        const value = 'John Doe <john@example.com> [https://example.com]'
        const expected = {
          name: 'John Doe',
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse name [url] <email>', () => {
        const value = 'John Doe [https://example.com] <john@example.com>'
        const expected = {
          name: 'John Doe',
          link: 'https://example.com',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('multiple values (first wins)', () => {
      it('should use first email when multiple emails present', () => {
        const value = 'John (john1@example.com) (john2@example.com)'
        const expected = {
          name: 'John (john2@example.com)',
          email: 'john1@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should use first URL when multiple URLs present', () => {
        const value = 'John (https://example.com/1) (https://example.com/2)'
        const expected = {
          name: 'John (https://example.com/2)',
          link: 'https://example.com/1',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('name split by bracketed content', () => {
      it('should reassemble name around bracketed email', () => {
        const value = 'Mock (john@example.com) Name'
        const expected = {
          name: 'Mock Name',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should reassemble name around bracketed URL', () => {
        const value = 'Mock (https://example.com) Name'
        const expected = {
          name: 'Mock Name',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('non-email/URL bracket content preserved in name', () => {
      it('should preserve role in parentheses', () => {
        const value = 'John Doe (Editor)'
        const expected = { name: 'John Doe (Editor)' }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should preserve role and extract email', () => {
        const value = 'John Doe (Editor) <john@example.com>'
        const expected = {
          name: 'John Doe (Editor)',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should preserve title in square brackets and extract email and url', () => {
        const value = 'Dr. John [CEO] <john@example.com> (https://example.com)'
        const expected = {
          name: 'Dr. John [CEO]',
          email: 'john@example.com',
          link: 'https://example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('nested brackets', () => {
      it('should handle nested parentheses', () => {
        const value = 'John ((nick)) <john@example.com>'
        const expected = {
          name: 'John ((nick))',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should handle nested parentheses with name inside', () => {
        const value = 'John (hello (world)) <john@example.com>'
        const expected = {
          name: 'John (hello (world))',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })
    })

    describe('unmatched brackets', () => {
      it('should preserve unmatched parenthesis as literal text', () => {
        const value = 'John (test'
        const expected = { name: 'John (test' }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should preserve unmatched angle bracket as literal text', () => {
        const value = 'John <broken'
        const expected = { name: 'John <broken' }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should preserve unmatched square bracket as literal text', () => {
        const value = 'John [incomplete'
        const expected = { name: 'John [incomplete' }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should not close a bracket with a closer of another type', () => {
        const value = 'John (Doe] <john@example.com>'
        const expected = {
          name: 'John (Doe]',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should preserve a long run of unmatched parentheses in linear time', () => {
        const value = `${'( '.repeat(99999)}(`
        const expected = { name: value }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should skip empty brackets and extract email', () => {
        const value = 'John () <john@example.com>'
        const expected = {
          name: 'John',
          email: 'john@example.com',
        }

        expect(parsePerson(value)).toEqual(expected)
      })

      it('should parse bracketed-only email input', () => {
        const value = '(john@example.com)'
        const expected = { email: 'john@example.com' }

        expect(parsePerson(value)).toEqual(expected)
      })
    })
  })

  describe('markup around the person', () => {
    it('should strip tags around email (name)', () => {
      const value = '<p>john@example.com (John Doe)</p>'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip tags around name <email>', () => {
      const value = '<p>John Doe <john@example.com></p>'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip tags around unbracketed name and email', () => {
      const value = '<p>John Doe john@example.com</p>'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip tags around the name only', () => {
      const value = '<b>John Doe</b> (john@example.com)'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip tags when there is no address', () => {
      const value = '<p>John Doe</p>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should read the email of a mailto anchor', () => {
      const value = '<a href="mailto:john@example.com">John Doe</a>'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should read the email of a mailto anchor with a subject', () => {
      const value = '<a href="mailto:john@example.com?subject=Feed">John Doe</a>'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should keep the email in the text over the one of a mailto anchor', () => {
      const value = '<a href="mailto:office@example.com">john@example.com</a> (John Doe)'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should ignore a mailto anchor that holds no valid email', () => {
      const value = '<a href="mailto:john">John Doe</a>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should ignore the link in an anchor', () => {
      const value = '<a href="https://example.com">John Doe</a>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should collapse whitespace between tags', () => {
      const value = '<b>John</b>\n<i>Doe</i>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should separate words at a self-closing tag', () => {
      const value = '<p>John<br/>Doe</p>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should return undefined for tags with no text', () => {
      const value = '<p></p>'

      expect(parsePerson(value)).toBeUndefined()
    })

    it('should strip a tag whose attribute value holds a closing angle bracket', () => {
      const value = '<p class="x>y">John Doe</p>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip a tag whose single-quoted attribute value holds a closing angle bracket', () => {
      const value = "<p class='x>y'>John Doe</p>"
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip a self-closing tag whose attribute value holds a closing angle bracket', () => {
      const value = '<p>John <img alt="x>y" />Doe</p>'
      const expected = {
        name: 'John Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should keep a bracketed nickname without a closing tag in the name', () => {
      const value = 'John <nick>'
      const expected = {
        name: 'John <nick>',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should drop the text of a Cloudflare email protection anchor', () => {
      const value =
        '<a href="/cdn-cgi/l/email-protection" class="__cf_email__" data-cfemail="5a30">[email&#160;protected]</a> (Jane Doe)'
      const expected = {
        name: 'Jane Doe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should return undefined for a Cloudflare email protection anchor alone', () => {
      const value =
        '<a href="/cdn-cgi/l/email-protection" class="__cf_email__" data-cfemail="5a30">[email&#160;protected]</a>'

      expect(parsePerson(value)).toBeUndefined()
    })

    // Bun gives up on a slow match after a second or two, so one value never times out.
    it('should handle long runs of unclosed tags', () => {
      for (const opening of ['<a ', '<b ', '<i ', '<p ', '<u ', '<s ']) {
        const run = opening.repeat(150000).trim()
        const value = `<b>John Doe</b> ${run} `
        const expected = { name: `John Doe ${run}` }

        expect(parsePerson(value)).toEqual(expected)
      }
    })

    it('should handle a long run of href attributes', () => {
      const run = ' href=mailto:'.repeat(40000)
      const value = `<a${run}>John Doe</a>`
      const expected = { name: 'John Doe' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should handle runs of quotes in an unclosed tag', () => {
      for (let length = 200; length < 260; length++) {
        const run = '"'.repeat(length)
        const value = `<b>John Doe</b> <a ${run}`
        const expected = { name: `John Doe <a ${run}` }

        expect(parsePerson(value)).toEqual(expected)
      }
    })
  })

  describe('unbracketed mixed content', () => {
    it('should extract email before name', () => {
      const value = 'jsmith@example.org John Smith'
      const expected = {
        name: 'John Smith',
        email: 'jsmith@example.org',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should extract email after name', () => {
      const value = 'John Doe john@example.com'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should extract URL after name', () => {
      const value = 'John Doe https://example.com'
      const expected = {
        name: 'John Doe',
        link: 'https://example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should extract email from middle of name', () => {
      const value = 'John john@example.com Doe'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should extract URL from middle of name', () => {
      const value = 'John https://example.com Doe'
      const expected = {
        name: 'John Doe',
        link: 'https://example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip mailto: prefix from unbracketed email', () => {
      const value = 'John Doe mailto:john@example.com'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should extract URL containing @ after name', () => {
      const value = 'John Doe https://example.com/@johndoe'
      const expected = {
        name: 'John Doe',
        link: 'https://example.com/@johndoe',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should treat plain string without email or URL as name', () => {
      const value = 'John Doe, Editor-in-Chief'
      const expected = { name: 'John Doe, Editor-in-Chief' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should preserve hyphenated name', () => {
      const value = 'Jean-Pierre de la Croix'
      const expected = { name: 'Jean-Pierre de la Croix' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should preserve name with slash separator', () => {
      const value = 'Smith / Jones'
      const expected = { name: 'Smith / Jones' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should treat string with @ but no valid email or URL as name', () => {
      const value = 'John @ Company'
      const expected = { name: 'John @ Company' }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip comma separator between name and email', () => {
      const value = 'John Smith, john@example.com'
      const expected = {
        name: 'John Smith',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip hyphen separator between name and email', () => {
      const value = 'John Smith - john@example.com'
      const expected = {
        name: 'John Smith',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip separators between name, email and URL', () => {
      const value = 'John Smith - john@example.com - http://example.com/'
      const expected = {
        name: 'John Smith',
        email: 'john@example.com',
        link: 'http://example.com/',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip mailto: query string from unbracketed email', () => {
      const value = 'John Doe mailto:john@example.com?subject=feedback'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should strip a separator ahead of the name when the email comes first', () => {
      const value = 'john@example.com - John Doe'
      const expected = {
        name: 'John Doe',
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should parse a long run of dots after www. in linear time', () => {
      const link = `www.${'.'.repeat(200000)}`
      const value = `${link} John`
      const expected = {
        name: 'John',
        link,
      }

      expect(parsePerson(value)).toEqual(expected)
    })

    it('should keep a long run of separators inside the name in linear time', () => {
      const name = `John${','.repeat(200000)}Doe`
      const value = `john@example.com ${name}`
      const expected = {
        name,
        email: 'john@example.com',
      }

      expect(parsePerson(value)).toEqual(expected)
    })
  })
})

describe('parseCategory', () => {
  it('should parse complete category object', () => {
    const value = {
      '#text': 'Technology',
      '@domain': 'http://example.com/categories',
    }
    const expected = {
      name: 'Technology',
      domain: 'http://example.com/categories',
    }

    expect(parseCategory(value)).toEqual(expected)
  })

  it('should handle category with only name (with #text)', () => {
    const value = {
      '#text': 'Technology',
    }
    const expected = {
      name: 'Technology',
    }

    expect(parseCategory(value)).toEqual(expected)
  })

  it('should handle category with only name (without #text)', () => {
    const value = 'Technology'
    const expected = {
      name: 'Technology',
    }

    expect(parseCategory(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 123,
      '@domain': true,
    }
    const expected = {
      name: '123',
    }

    expect(parseCategory(value)).toEqual(expected)
  })

  it('should handle partial objects (missing name)', () => {
    const value = {
      '@domain': 'http://example.com/categories',
    }
    const expected = {
      domain: 'http://example.com/categories',
    }

    expect(parseCategory(value)).toEqual(expected)
  })

  it('should return undefined for empty object', () => {
    const value = {}

    expect(parseCategory(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseCategory(null)).toBeUndefined()
  })
})

describe('parseCloud', () => {
  it('should handle valid cloud object (also with coercible values)', () => {
    const value = {
      '@domain': 'rpc.example.com',
      '@port': '80',
      '@path': '/RPC2',
      '@registerprocedure': 'pingMe',
      '@protocol': 'soap',
    }
    const expected = {
      domain: 'rpc.example.com',
      port: 80,
      path: '/RPC2',
      registerProcedure: 'pingMe',
      protocol: 'soap',
    }

    expect(parseCloud(value)).toEqual(expected)
  })

  it('should handle partial objects (missing required fields)', () => {
    const value = {
      '@domain': 'rpc.example.com',
      '@protocol': 'soap',
    }
    const expected = {
      domain: 'rpc.example.com',
      protocol: 'soap',
    }

    expect(parseCloud(value)).toEqual(expected)
  })

  it('should handle empty cloud object', () => {
    const value = {}

    expect(parseCloud(value)).toBeUndefined()
  })

  it('should handle non-object value', () => {
    expect(parseCloud('not an object')).toBeUndefined()
    expect(parseCloud(undefined)).toBeUndefined()
  })
})

describe('parseImage', () => {
  const expectedFull = {
    url: 'https://example.com/image.jpg',
    title: 'Example Image',
    link: 'https://example.com',
    description: 'Example description',
    height: 32,
    width: 32,
  }

  it('should parse complete image object (with correct values) (with #text)', () => {
    const value = {
      url: { '#text': 'https://example.com/image.jpg' },
      title: { '#text': 'Example Image' },
      link: { '#text': 'https://example.com' },
      description: { '#text': 'Example description' },
      height: { '#text': '32' },
      width: { '#text': '32' },
    }

    expect(parseImage(value)).toEqual(expectedFull)
  })

  it('should parse complete image object (with correct values) (without #text)', () => {
    const value = {
      url: 'https://example.com/image.jpg',
      title: 'Example Image',
      link: 'https://example.com',
      description: 'Example description',
      height: '32',
      width: '32',
    }

    expect(parseImage(value)).toEqual(expectedFull)
  })

  it('should parse complete image object (with correct values) (with array of values)', () => {
    const value = {
      url: ['https://example.com/image.jpg', 'https://example.com/alternate-image.jpg'],
      title: ['Example Image', 'Alternative Image Title'],
      link: ['https://example.com', 'https://example.com/alternate'],
      description: ['Example description', 'Alternative description'],
      height: ['32', '64'],
      width: ['32', '64'],
    }

    expect(parseImage(value)).toEqual(expectedFull)
  })

  it('should handle partial objects (missing required fields)', () => {
    const value = {
      url: { '#text': 'https://example.com/image.jpg' },
      title: { '#text': 'Example Image' },
    }
    const expected = {
      url: 'https://example.com/image.jpg',
      title: 'Example Image',
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should return undefined for non-object input', () => {
    expect(parseImage('not an object')).toBeUndefined()
    expect(parseImage(undefined)).toBeUndefined()
  })

  it('should handle empty image object', () => {
    const value = {}

    expect(parseImage(value)).toBeUndefined()
  })

  it('should handle prism namespace', () => {
    const value = {
      url: { '#text': 'https://example.com/image.jpg' },
      'prism:publicationname': { '#text': 'Nature' },
      'prism:coverdate': { '#text': '2023-03-15' },
      'prism:aggregationtype': { '#text': 'journal' },
    }
    const expected = {
      url: 'https://example.com/image.jpg',
      prism: {
        publicationName: 'Nature',
        coverDate: '2023-03-15',
        aggregationType: 'journal',
      },
    }

    expect(parseImage(value)).toEqual(expected)
  })

  it('should handle cc namespace', () => {
    const value = {
      url: { '#text': 'https://example.com/image.jpg' },
      'cc:license': { '#text': 'https://creativecommons.org/licenses/by/4.0/' },
    }
    const expected = {
      url: 'https://example.com/image.jpg',
      cc: {
        license: 'https://creativecommons.org/licenses/by/4.0/',
      },
    }

    expect(parseImage(value)).toEqual(expected)
  })
})

describe('parseTextInput', () => {
  const expectedFull = {
    title: 'Search Title',
    description: 'Search Description',
    name: 'searchForm',
    link: 'https://example.com/search',
  }

  it('should handle valid textInput object (with #text)', () => {
    const value = {
      title: { '#text': 'Search Title' },
      description: { '#text': 'Search Description' },
      name: { '#text': 'searchForm' },
      link: { '#text': 'https://example.com/search' },
    }

    expect(parseTextInput(value)).toEqual(expectedFull)
  })

  it('should handle valid textInput object (without #text)', () => {
    const value = {
      title: 'Search Title',
      description: 'Search Description',
      name: 'searchForm',
      link: 'https://example.com/search',
    }

    expect(parseTextInput(value)).toEqual(expectedFull)
  })

  it('should handle valid textInput object (with array of values)', () => {
    const value = {
      title: ['Search Title', 'Alternative Search Title'],
      description: ['Search Description', 'Extended Search Description'],
      name: ['searchForm', 'advancedSearchForm'],
      link: ['https://example.com/search', 'https://example.com/advanced-search'],
    }

    expect(parseTextInput(value)).toEqual(expectedFull)
  })

  it('should handle partial objects (missing some fields)', () => {
    const value = {
      title: { '#text': 'Search Title' },
      link: { '#text': 'https://example.com/search' },
    }
    const expected = {
      title: 'Search Title',
      link: 'https://example.com/search',
    }

    expect(parseTextInput(value)).toEqual(expected)
  })

  it('should handle empty textInput object', () => {
    const value = {}

    expect(parseTextInput(value)).toBeUndefined()
  })

  it('should handle non-object value', () => {
    expect(parseTextInput('not an object')).toBeUndefined()
    expect(parseTextInput(undefined)).toBeUndefined()
  })

  it('should handle coercible values', () => {
    const value = {
      title: { '#text': 123 },
      description: { '#text': 'Search Description' },
      name: { '#text': 'searchForm' },
      link: { '#text': 'https://example.com/search' },
    }
    const expected = {
      title: '123',
      description: 'Search Description',
      name: 'searchForm',
      link: 'https://example.com/search',
    }

    expect(parseTextInput(value)).toEqual(expected)
  })

  it('should handle prism namespace', () => {
    const value = {
      title: { '#text': 'Search Title' },
      'prism:publicationname': { '#text': 'Nature' },
      'prism:coverdate': { '#text': '2023-03-15' },
    }
    const expected = {
      title: 'Search Title',
      prism: {
        publicationName: 'Nature',
        coverDate: '2023-03-15',
      },
    }

    expect(parseTextInput(value)).toEqual(expected)
  })

  it('should apply custom parseDateFn to prism namespace dates', () => {
    const value = {
      title: { '#text': 'Search Title' },
      'prism:coverdate': { '#text': '2023-03-15T12:00:00Z' },
    }
    const expected = {
      title: 'Search Title',
      prism: {
        coverDate: new Date('2023-03-15T12:00:00Z'),
      },
    }

    expect(parseTextInput(value, { parseDateFn: (raw) => new Date(raw) })).toEqual(expected)
  })
})

describe('parseSkipHours', () => {
  it('should parse array of hour objects (with #text)', () => {
    const value = {
      hour: [{ '#text': '0' }, { '#text': '1' }, { '#text': '2' }, { '#text': '23' }],
    }
    const expected = [0, 1, 2, 23]

    expect(parseSkipHours(value)).toEqual(expected)
  })

  it('should parse array of hour objects (without #text)', () => {
    const value = {
      hour: ['0', '1', '2', '23'],
    }
    const expected = [0, 1, 2, 23]

    expect(parseSkipHours(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      hour: [{ '#text': '0' }, { '#text': 'not a number' }, { '#text': '5' }],
    }

    expect(parseSkipHours(value)).toEqual([0, 5])
  })

  it('should parse a single hour object (with #text)', () => {
    const value = {
      hour: { '#text': '0' },
    }
    const expected = [0]

    expect(parseSkipHours(value)).toEqual(expected)
  })

  it('should parse a single hour (without #text)', () => {
    const value = {
      hour: '0',
    }
    const expected = [0]

    expect(parseSkipHours(value)).toEqual(expected)
  })

  it('should return undefined for a single empty hour', () => {
    const value = {
      hour: '',
    }

    expect(parseSkipHours(value)).toBeUndefined()
  })

  it('should return undefined for missing hour', () => {
    const value = {}

    expect(parseSkipHours(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseSkipHours('not an object')).toBeUndefined()
    expect(parseSkipHours(undefined)).toBeUndefined()
  })
})

describe('parseSkipDays', () => {
  it('should parse array of day objects (with #text)', () => {
    const value = {
      day: [{ '#text': 'Monday' }, { '#text': 'Saturday' }, { '#text': 'Sunday' }],
    }
    const expected = ['Monday', 'Saturday', 'Sunday']

    expect(parseSkipDays(value)).toEqual(expected)
  })

  it('should parse array of day objects (without #text)', () => {
    const value = {
      day: ['Monday', 'Saturday', 'Sunday'],
    }
    const expected = ['Monday', 'Saturday', 'Sunday']

    expect(parseSkipDays(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      day: [{ '#text': 'Monday' }, { '#text': 123 }, { '#text': '' }],
    }

    expect(parseSkipDays(value)).toEqual(['Monday', '123'])
  })

  it('should parse a single day object (with #text)', () => {
    const value = {
      day: { '#text': 'Monday' },
    }
    const expected = ['Monday']

    expect(parseSkipDays(value)).toEqual(expected)
  })

  it('should parse a single day (without #text)', () => {
    const value = {
      day: 'Monday',
    }
    const expected = ['Monday']

    expect(parseSkipDays(value)).toEqual(expected)
  })

  it('should return undefined for a single empty day', () => {
    const value = {
      day: '',
    }

    expect(parseSkipDays(value)).toBeUndefined()
  })

  it('should return undefined for missing day', () => {
    const value = {}

    expect(parseSkipDays(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseSkipDays('not an object')).toBeUndefined()
    expect(parseSkipDays(undefined)).toBeUndefined()
  })
})

describe('parseEnclosure', () => {
  it('should parse valid enclosure object', () => {
    const value = {
      '@url': 'https://example.com/audio.mp3',
      '@length': '12345678',
      '@type': 'audio/mpeg',
    }
    const expected = {
      url: 'https://example.com/audio.mp3',
      length: 12345678,
      type: 'audio/mpeg',
    }

    expect(parseEnclosure(value)).toEqual(expected)
  })

  it('should handle partial objects (missing required fields)', () => {
    const value = {
      '@url': 'https://example.com/audio.mp3',
      '@type': 'audio/mpeg',
    }
    const expected = {
      url: 'https://example.com/audio.mp3',
      type: 'audio/mpeg',
    }

    expect(parseEnclosure(value)).toEqual(expected)
  })

  it('should handle partial objects (with invalid values)', () => {
    const value = {
      '@url': 'https://example.com/audio.mp3',
      '@length': 'not a number',
      '@type': 123,
    }
    const expected = {
      url: 'https://example.com/audio.mp3',
      type: '123',
    }

    expect(parseEnclosure(value)).toEqual(expected)
  })

  it('should return undefined for missing enclosure', () => {
    const value = {}

    expect(parseEnclosure(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseEnclosure('not an object')).toBeUndefined()
    expect(parseEnclosure(undefined)).toBeUndefined()
  })
})

describe('parseGuid', () => {
  it('should parse complete guid object', () => {
    const value = {
      '#text': 'https://example.com/posts/123456',
      '@ispermalink': 'true',
    }
    const expected = {
      value: 'https://example.com/posts/123456',
      isPermaLink: true,
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should parse guid with only required value field (as object)', () => {
    const value = {
      '#text': 'https://example.com/posts/123456',
    }
    const expected = {
      value: 'https://example.com/posts/123456',
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should parse guid with only required value field (as string)', () => {
    const value = 'https://example.com/posts/123456'
    const expected = {
      value: 'https://example.com/posts/123456',
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 123456,
    }
    const expected = {
      value: '123456',
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should handle objects with mixed valid and invalid properties', () => {
    const value = {
      '#text': 'https://example.com/posts/123456',
      '@ispermalink': 'false',
      '@invalid': 'property',
    }
    const expected = {
      value: 'https://example.com/posts/123456',
      isPermaLink: false,
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should handle partial objects (missing value)', () => {
    const value = {
      '@ispermalink': 'true',
    }
    const expected = {
      isPermaLink: true,
    }

    expect(parseGuid(value)).toEqual(expected)
  })

  it('should return undefined for empty objects', () => {
    const value = {}

    expect(parseGuid(value)).toBeUndefined()
  })

  it('should return undefined for objects with only unrelated properties', () => {
    const value = {
      '@unrelated': 'property',
      random: 'value',
    }

    expect(parseGuid(value)).toBeUndefined()
  })

  it('should return undefined for unsupported input', () => {
    expect(parseGuid(undefined)).toBeUndefined()
    expect(parseGuid(null)).toBeUndefined()
    expect(parseGuid([])).toBeUndefined()
  })
})

describe('parseSource', () => {
  it('should parse complete source object', () => {
    const value = {
      '#text': 'Technology',
      '@url': 'http://example.com/source',
    }
    const expected = {
      title: 'Technology',
      url: 'http://example.com/source',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle source with only title (with #text)', () => {
    const value = { '#text': 'Technology' }
    const expected = { title: 'Technology' }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle source with only title (without #text)', () => {
    const value = 'Technology'
    const expected = { title: 'Technology' }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      '#text': 123,
      '@url': true,
    }
    const expected = { title: '123' }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should handle partial objects (missing title)', () => {
    const value = {
      '@url': 'http://example.com/categories',
    }
    const expected = {
      url: 'http://example.com/categories',
    }

    expect(parseSource(value)).toEqual(expected)
  })

  it('should return undefined for empty object', () => {
    const value = {}

    expect(parseSource(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseSource(null)).toBeUndefined()
  })
})

describe('parseItem', () => {
  const expectedFull = {
    title: 'Item Title',
    link: 'https://example.com/item',
    description: 'Item Description',
    authors: [{ name: 'John Doe', email: 'john@example.com' }],
    categories: [
      { name: 'Technology', domain: 'http://example.com/categories' },
      { name: 'Web Development' },
    ],
    comments: 'https://example.com/item/comments',
    enclosures: [
      {
        url: 'https://example.com/audio.mp3',
        length: 12345678,
        type: 'audio/mpeg',
      },
    ],
    guid: { value: 'https://example.com/guid/1234' },
    pubDate: 'Mon, 15 Mar 2023 12:30:00 GMT',
    source: { title: 'Example Source', url: 'https://example.com/source.xml' },
  }

  it('should parse complete item object (with #text)', () => {
    const value = {
      title: { '#text': 'Item Title' },
      link: { '#text': 'https://example.com/item' },
      description: { '#text': 'Item Description' },
      author: [{ '#text': 'John Doe (john@example.com)' }],
      category: [
        { '#text': 'Technology', '@domain': 'http://example.com/categories' },
        { '#text': 'Web Development' },
      ],
      comments: { '#text': 'https://example.com/item/comments' },
      enclosure: {
        '@url': 'https://example.com/audio.mp3',
        '@length': '12345678',
        '@type': 'audio/mpeg',
      },
      guid: { '#text': 'https://example.com/guid/1234' },
      pubdate: { '#text': 'Mon, 15 Mar 2023 12:30:00 GMT' },
      source: { '#text': 'Example Source', '@url': 'https://example.com/source.xml' },
    }

    expect(parseItem(value)).toEqual(expectedFull)
  })

  it('should parse complete item object (with arrays of values)', () => {
    const value = {
      title: ['Item Title', 'Alternative Item Title'],
      link: ['https://example.com/item', 'https://example.com/item-alternate'],
      description: ['Item Description', 'Extended Item Description'],
      author: ['John Doe (john@example.com)'],
      category: [
        { '#text': 'Technology', '@domain': 'http://example.com/categories' },
        'Web Development',
      ],
      comments: ['https://example.com/item/comments', 'https://example.com/item/discussion'],
      enclosure: [
        {
          '@url': 'https://example.com/audio.mp3',
          '@length': '12345678',
          '@type': 'audio/mpeg',
        },
      ],
      guid: ['https://example.com/guid/1234', 'https://example.com/guid/5678'],
      pubdate: ['Mon, 15 Mar 2023 12:30:00 GMT', 'Tue, 16 Mar 2023 14:45:00 GMT'],
      source: [
        { '#text': 'Example Source', '@url': 'https://example.com/source.xml' },
        { '#text': 'Alternative Source', '@url': 'https://example.com/alt-source.xml' },
      ],
    }

    expect(parseItem(value)).toEqual(expectedFull)
  })

  it('should parse complete item object (without #text)', () => {
    const value = {
      title: 'Item Title',
      link: 'https://example.com/item',
      description: 'Item Description',
      author: ['John Doe (john@example.com)'],
      category: [
        { '#text': 'Technology', '@domain': 'http://example.com/categories' },
        'Web Development',
      ],
      comments: 'https://example.com/item/comments',
      enclosure: {
        '@url': 'https://example.com/audio.mp3',
        '@length': '12345678',
        '@type': 'audio/mpeg',
      },
      guid: 'https://example.com/guid/1234',
      pubdate: 'Mon, 15 Mar 2023 12:30:00 GMT',
      source: { '#text': 'Example Source', '@url': 'https://example.com/source.xml' },
    }

    expect(parseItem(value)).toEqual(expectedFull)
  })

  it('should handle minimal item with title only', () => {
    const value = {
      title: { '#text': 'Item Title' },
    }
    const expected = {
      title: 'Item Title',
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle item with expirationDate', () => {
    const value = {
      title: { '#text': 'Item Title' },
      pubdate: { '#text': 'Thu, 05 Sep 2002 00:00:01 GMT' },
      expirationdate: { '#text': 'Fri, 06 Sep 2002 00:00:01 GMT' },
    }
    const expected = {
      title: 'Item Title',
      pubDate: 'Thu, 05 Sep 2002 00:00:01 GMT',
      expirationDate: 'Fri, 06 Sep 2002 00:00:01 GMT',
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle minimal item with description only', () => {
    const value = {
      description: { '#text': 'Item Description' },
    }
    const expected = {
      description: 'Item Description',
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const value = {
      title: { '#text': 123 },
      pubDate: { '#text': true },
      author: [{ '#text': 456 }],
    }

    expect(parseItem(value)).toEqual({
      title: '123',
      authors: [{ name: '456' }],
    })
  })

  it('should return empty object for empty input', () => {
    const value = {}

    expect(parseItem(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseItem('not an object')).toBeUndefined()
    expect(parseItem(undefined)).toBeUndefined()
  })

  it('should handle atom namespace', () => {
    const value = {
      title: { '#text': 'Item 1' },
      'atom:link': { '@href': 'http://example.com', '@rel': 'self' },
    }
    const expected = {
      title: 'Item 1',
      atom: { links: [{ href: 'http://example.com', rel: 'self' }] },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle dc namespace', () => {
    const value = {
      title: { '#text': 'Example Entry' },
      'dc:creator': { '#text': 'John Doe' },
    }
    const expected = {
      title: 'Example Entry',
      dc: {
        creators: ['John Doe'],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle dcterms namespace', () => {
    const value = {
      title: { '#text': 'Example Entry' },
      'dcterms:created': { '#text': '2023-02-01T00:00:00Z' },
      'dcterms:license': { '#text': 'MIT License' },
    }
    const expected = {
      title: 'Example Entry',
      dcterms: {
        licenses: ['MIT License'],
        created: ['2023-02-01T00:00:00Z'],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle content namespace', () => {
    const value = {
      title: { '#text': 'Example Entry' },
      'content:encoded': { '#text': '<![CDATA[<div>John Doe</div>]]>' },
    }
    const expected = {
      title: 'Example Entry',
      content: { encoded: '<div>John Doe</div>' },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle slash namespace', () => {
    const value = {
      title: { '#text': 'Example Entry' },
      'slash:comments': { '#text': '10' },
    }
    const expected = {
      title: 'Example Entry',
      slash: { comments: 10 },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle itunes namespace', () => {
    const value = {
      title: { '#text': 'Podcast Episode' },
      'itunes:duration': { '#text': '1800' },
      'itunes:explicit': { '#text': 'no' },
    }
    const expected = {
      title: 'Podcast Episode',
      itunes: {
        duration: 1800,
        explicit: false,
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle podcast namespace', () => {
    const value = {
      title: { '#text': 'Podcast Episode' },
      'podcast:transcript': { '@url': 'https://example.com/transcript.txt', '@type': 'text/plain' },
    }
    const expected = {
      title: 'Podcast Episode',
      podcast: {
        transcripts: [{ url: 'https://example.com/transcript.txt', type: 'text/plain' }],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle psc namespace', () => {
    const value = {
      title: { '#text': 'Podcast Episode 1' },
      'psc:chapters': {
        'psc:chapter': [
          {
            '@start': '00:00:00.000',
            '@title': 'Introduction',
          },
          {
            '@start': '00:05:30.000',
            '@title': 'Main Topic',
          },
        ],
      },
    }
    const expected = {
      title: 'Podcast Episode 1',
      psc: {
        chapters: [
          {
            start: '00:00:00.000',
            title: 'Introduction',
          },
          {
            start: '00:05:30.000',
            title: 'Main Topic',
          },
        ],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle media namespace', () => {
    const value = {
      title: { '#text': 'Media Item' },
      'media:content': { '@url': 'https://example.com/video.mp4', '@type': 'video/mp4' },
    }
    const expected = {
      title: 'Media Item',
      media: {
        contents: [{ url: 'https://example.com/video.mp4', type: 'video/mp4' }],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle thr namespace', () => {
    const value = {
      title: { '#text': 'Reply Item' },
      'thr:in-reply-to': {
        '@ref': 'http://example.com/posts/1',
        '@href': 'http://example.com/posts/1',
      },
    }
    const expected = {
      title: 'Reply Item',
      thr: {
        inReplyTos: [{ ref: 'http://example.com/posts/1', href: 'http://example.com/posts/1' }],
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle annotate namespace', () => {
    const value = {
      title: { '#text': 'Re: Hello, World!' },
      'annotate:reference': { '@rdf:resource': 'http://example.com/discuss/1' },
    }
    const expected = {
      title: 'Re: Hello, World!',
      annotate: {
        reference: 'http://example.com/discuss/1',
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle wfw namespace', () => {
    const value = {
      title: { '#text': 'Blog Post' },
      'wfw:comment': { '#text': 'https://example.com/comment' },
      'wfw:commentrss': { '#text': 'https://example.com/comments/feed' },
    }
    const expected = {
      title: 'Blog Post',
      wfw: {
        comment: 'https://example.com/comment',
        commentRss: 'https://example.com/comments/feed',
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle source namespace', () => {
    const value = {
      title: { '#text': 'Source Item' },
      'source:markdown': { '#text': '# Example markdown content' },
      'source:inreplyto': { '@ispermalink': 'false', '#text': 'did:plc:iwl32vekohccji6khfdt3clw' },
      'source:comments': { '@count': '2', '@feedurl': 'http://example.org/item/1/comments.xml' },
    }
    const expected = {
      title: 'Source Item',
      sourceNs: {
        markdown: '# Example markdown content',
        inReplyTo: { value: 'did:plc:iwl32vekohccji6khfdt3clw', isPermaLink: false },
        comments: { count: 2, feedUrl: 'http://example.org/item/1/comments.xml' },
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })

  it('should handle georss namespace', () => {
    const value = {
      title: { '#text': 'Location Item' },
      'georss:point': { '#text': '42.3601 -71.0589' },
    }
    const expected = {
      title: 'Location Item',
      georss: {
        point: { lat: 42.3601, lng: -71.0589 },
      },
    }

    expect(parseItem(value)).toEqual(expected)
  })
})

describe('parseFeed', () => {
  const expectedFull = {
    title: 'Feed Title',
    link: 'https://example.com',
    description: 'Feed Description',
    language: 'en-us',
    copyright: '© 2023 Example',
    managingEditor: { email: 'editor@example.com' },
    webMaster: { email: 'webmaster@example.com' },
    pubDate: 'Mon, 15 Mar 2023 12:00:00 GMT',
    lastBuildDate: 'Mon, 15 Mar 2023 13:00:00 GMT',
    categories: [{ name: 'Technology', domain: 'http://example.com/categories' }],
    generator: 'Example RSS Generator',
    docs: 'https://example.com/rss-docs',
    cloud: {
      domain: 'rpc.example.com',
      port: 80,
      path: '/RPC2',
      registerProcedure: 'pingMe',
      protocol: 'soap',
    },
    ttl: 60,
    image: {
      url: 'https://example.com/image.jpg',
      title: 'Example Image',
      link: 'https://example.com',
      description: 'Some image description',
    },
    rating: 'The PICS rating of the feed',
    textInput: {
      title: 'Search',
      description: 'Search this feed',
      name: 'q',
      link: 'https://example.com/search',
    },
    skipHours: [0, 1],
    skipDays: ['Saturday', 'Sunday'],
    items: [
      {
        title: 'Item 1 Title',
        link: 'https://example.com/item1',
        description: 'Item 1 Description',
      },
      {
        title: 'Item 2 Title',
        link: 'https://example.com/item2',
        description: 'Item 2 Description',
      },
    ],
  }

  it('should parse complete feed object (with #text)', () => {
    const channel = {
      title: { '#text': 'Feed Title' },
      link: { '#text': 'https://example.com' },
      description: { '#text': 'Feed Description' },
      language: { '#text': 'en-us' },
      copyright: { '#text': '© 2023 Example' },
      managingeditor: { '#text': 'editor@example.com' },
      webmaster: { '#text': 'webmaster@example.com' },
      pubdate: { '#text': 'Mon, 15 Mar 2023 12:00:00 GMT' },
      lastbuilddate: { '#text': 'Mon, 15 Mar 2023 13:00:00 GMT' },
      category: [{ '#text': 'Technology', '@domain': 'http://example.com/categories' }],
      generator: { '#text': 'Example RSS Generator' },
      docs: { '#text': 'https://example.com/rss-docs' },
      cloud: {
        '@domain': 'rpc.example.com',
        '@port': '80',
        '@path': '/RPC2',
        '@registerprocedure': 'pingMe',
        '@protocol': 'soap',
      },
      ttl: { '#text': '60' },
      image: {
        url: { '#text': 'https://example.com/image.jpg' },
        title: { '#text': 'Example Image' },
        link: { '#text': 'https://example.com' },
        description: { '#text': 'Some image description' },
      },
      rating: { '#text': 'The PICS rating of the feed' },
      textinput: {
        title: { '#text': 'Search' },
        description: { '#text': 'Search this feed' },
        name: { '#text': 'q' },
        link: { '#text': 'https://example.com/search' },
      },
      skiphours: {
        hour: [{ '#text': '0' }, { '#text': '1' }],
      },
      skipdays: {
        day: [{ '#text': 'Saturday' }, { '#text': 'Sunday' }],
      },
      item: [
        {
          title: { '#text': 'Item 1 Title' },
          link: { '#text': 'https://example.com/item1' },
          description: { '#text': 'Item 1 Description' },
        },
        {
          title: { '#text': 'Item 2 Title' },
          link: { '#text': 'https://example.com/item2' },
          description: { '#text': 'Item 2 Description' },
        },
      ],
    }
    const value = { channel }

    expect(parseFeed(value)).toEqual(expectedFull)
  })

  it('should parse complete feed object (without #text)', () => {
    const channel = {
      title: 'Feed Title',
      link: 'https://example.com',
      description: 'Feed Description',
      language: 'en-us',
      copyright: '© 2023 Example',
      managingeditor: 'editor@example.com',
      webmaster: 'webmaster@example.com',
      pubdate: 'Mon, 15 Mar 2023 12:00:00 GMT',
      lastbuilddate: 'Mon, 15 Mar 2023 13:00:00 GMT',
      category: [{ '#text': 'Technology', '@domain': 'http://example.com/categories' }],
      generator: 'Example RSS Generator',
      docs: 'https://example.com/rss-docs',
      cloud: {
        '@domain': 'rpc.example.com',
        '@port': '80',
        '@path': '/RPC2',
        '@registerprocedure': 'pingMe',
        '@protocol': 'soap',
      },
      ttl: '60',
      image: {
        url: 'https://example.com/image.jpg',
        title: 'Example Image',
        link: 'https://example.com',
        description: 'Some image description',
      },
      rating: 'The PICS rating of the feed',
      textinput: {
        title: 'Search',
        description: 'Search this feed',
        name: 'q',
        link: 'https://example.com/search',
      },
      skiphours: {
        hour: ['0', '1'],
      },
      skipdays: {
        day: ['Saturday', 'Sunday'],
      },
      item: [
        {
          title: 'Item 1 Title',
          link: 'https://example.com/item1',
          description: 'Item 1 Description',
        },
        {
          title: 'Item 2 Title',
          link: 'https://example.com/item2',
          description: 'Item 2 Description',
        },
      ],
    }
    const value = { channel }

    expect(parseFeed(value)).toEqual(expectedFull)
  })

  it('should parse complete feed object (with array of values)', () => {
    const channel = {
      title: ['Feed Title', 'Alternative Feed Title'],
      link: ['https://example.com', 'https://example.com/alternate'],
      description: ['Feed Description', 'Extended Feed Description'],
      language: ['en-us', 'fr-fr'],
      copyright: ['© 2023 Example', 'Copyright 2023, Example Inc.'],
      managingeditor: ['editor@example.com', 'chief-editor@example.com'],
      webmaster: ['webmaster@example.com', 'tech@example.com'],
      pubdate: ['Mon, 15 Mar 2023 12:00:00 GMT', 'Tue, 16 Mar 2023 12:00:00 GMT'],
      lastbuilddate: ['Mon, 15 Mar 2023 13:00:00 GMT', 'Tue, 16 Mar 2023 14:00:00 GMT'],
      category: [{ '#text': 'Technology', '@domain': 'http://example.com/categories' }],
      generator: ['Example RSS Generator', 'Alternative RSS Generator'],
      docs: ['https://example.com/rss-docs', 'https://example.com/rss-specification'],
      cloud: [
        {
          '@domain': 'rpc.example.com',
          '@port': '80',
          '@path': '/RPC2',
          '@registerprocedure': 'pingMe',
          '@protocol': 'soap',
        },
        {
          '@domain': 'rpc2.example.com',
          '@port': '443',
          '@path': '/RPC3',
          '@registerprocedure': 'notifyMe',
          '@protocol': 'xml-rpc',
        },
      ],
      ttl: ['60', '120'],
      image: [
        {
          url: 'https://example.com/image.jpg',
          title: 'Example Image',
          link: 'https://example.com',
          description: 'Some image description',
        },
        {
          url: 'https://example.com/alternate-image.jpg',
          title: 'Alternative Image',
          link: 'https://example.com/alternate',
          description: 'Alternative image description',
        },
      ],
      rating: ['The PICS rating of the feed', 'Alternative PICS rating'],
      textinput: [
        {
          title: 'Search',
          description: 'Search this feed',
          name: 'q',
          link: 'https://example.com/search',
        },
        {
          title: 'Advanced Search',
          description: 'Advanced search options',
          name: 'query',
          link: 'https://example.com/advanced-search',
        },
      ],
      skiphours: [{ hour: ['0', '1'] }, { hour: ['22', '23'] }],
      skipdays: [{ day: ['Saturday', 'Sunday'] }, { day: ['Monday', 'Friday'] }],
      item: [
        {
          title: 'Item 1 Title',
          link: 'https://example.com/item1',
          description: 'Item 1 Description',
        },
        {
          title: 'Item 2 Title',
          link: 'https://example.com/item2',
          description: 'Item 2 Description',
        },
      ],
    }
    const value = { channel }

    expect(parseFeed(value)).toEqual(expectedFull)
  })

  it('should handle minimal feed with only required fields', () => {
    const channel = {
      title: { '#text': 'Feed Title' },
    }
    const value = { channel }
    const expected = {
      title: 'Feed Title',
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle partial objects (missing required fields)', () => {
    const channel = {
      description: { '#text': 'Feed Description' },
    }
    const value = { channel }
    const expected = {
      description: 'Feed Description',
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle coercible values', () => {
    const channel = {
      title: { '#text': 123 },
      link: { '#text': 456 },
      ttl: { '#text': '60' },
      category: [{ '#text': 789 }],
      item: [
        {
          title: { '#text': 'Item Title' },
          guid: { '#text': 101112 },
        },
      ],
    }
    const value = { channel }
    const expected = {
      title: '123',
      link: '456',
      ttl: 60,
      categories: [{ name: '789' }],
      items: [{ title: 'Item Title', guid: { value: '101112' } }],
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should return undefined for missing channel', () => {
    const value = {}

    expect(parseFeed(value)).toBeUndefined()
  })

  it('should return undefined for non-object input', () => {
    expect(parseFeed('not an object')).toBeUndefined()
    expect(parseFeed(undefined)).toBeUndefined()
  })

  it('should handle complex nested structures', () => {
    const channel = {
      title: { '#text': 'Feed Title' },
      link: { '#text': 'https://example.com' },
      item: [
        {
          title: { '#text': 'Item 1' },
          category: [
            { '#text': 'Category 1' },
            { '#text': 'Category 2', '@domain': 'http://example.com/cat' },
          ],
          enclosure: {
            '@url': 'https://example.com/file.mp3',
            '@length': '12345',
            '@type': 'audio/mpeg',
          },
        },
        {
          title: { '#text': 'Item 2' },
          description: { '#text': 'Item 2 Description' },
          author: [{ '#text': 'Author 1' }, { '#text': 'Author 2' }],
        },
      ],
      image: {
        url: { '#text': 'https://example.com/image.jpg' },
        title: { '#text': 'Image Title' },
        link: { '#text': 'https://example.com' },
        height: { '#text': '32' },
        width: { '#text': '32' },
      },
    }
    const value = { channel }
    const expected = {
      title: 'Feed Title',
      link: 'https://example.com',
      items: [
        {
          title: 'Item 1',
          categories: [
            { name: 'Category 1' },
            { name: 'Category 2', domain: 'http://example.com/cat' },
          ],
          enclosures: [
            {
              url: 'https://example.com/file.mp3',
              length: 12345,
              type: 'audio/mpeg',
            },
          ],
        },
        {
          title: 'Item 2',
          description: 'Item 2 Description',
          authors: [{ name: 'Author 1' }, { name: 'Author 2' }],
        },
      ],
      image: {
        url: 'https://example.com/image.jpg',
        title: 'Image Title',
        link: 'https://example.com',
        height: 32,
        width: 32,
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle atom namespace', () => {
    const channel = {
      title: { '#text': 'Feed Title' },
      link: { '#text': 'https://example.com' },
      'atom:link': { '@href': 'http://example.com', '@rel': 'self' },
    }
    const value = { channel }
    const expected = {
      title: 'Feed Title',
      link: 'https://example.com',
      atom: { links: [{ href: 'http://example.com', rel: 'self' }] },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle dc namespace', () => {
    const channel = {
      title: { '#text': 'Feed Title' },
      link: { '#text': 'https://example.com' },
      'dc:creator': { '#text': 'John Doe' },
    }
    const value = { channel }
    const expected = {
      title: 'Feed Title',
      link: 'https://example.com',
      dc: {
        creators: ['John Doe'],
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle dcterms namespace', () => {
    const channel = {
      title: { '#text': 'Example Feed' },
      link: { '#text': 'https://example.com' },
      'dcterms:created': { '#text': '2023-01-01T00:00:00Z' },
      'dcterms:license': { '#text': 'Creative Commons Attribution 4.0' },
    }
    const value = { channel }
    const expected = {
      title: 'Example Feed',
      link: 'https://example.com',
      dcterms: {
        licenses: ['Creative Commons Attribution 4.0'],
        created: ['2023-01-01T00:00:00Z'],
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle sy namespace', () => {
    const channel = {
      title: { '#text': 'Example Feed' },
      link: { '#text': 'https://example.com' },
      'sy:updatefrequency': { '#text': '5' },
    }
    const value = { channel }
    const expected = {
      title: 'Example Feed',
      link: 'https://example.com',
      sy: { updateFrequency: 5 },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle itunes namespace', () => {
    const channel = {
      title: { '#text': 'Podcast Feed' },
      link: { '#text': 'https://example.com' },
      'itunes:author': { '#text': 'Podcast Author' },
      'itunes:category': { '@text': 'Technology' },
    }
    const value = { channel }
    const expected = {
      title: 'Podcast Feed',
      link: 'https://example.com',
      itunes: {
        author: 'Podcast Author',
        categories: [{ text: 'Technology' }],
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle podcast namespace', () => {
    const channel = {
      title: { '#text': 'Podcast 2.0 Feed' },
      link: { '#text': 'https://example.com' },
      'podcast:guid': { '#text': 'podcast-feed-guid-123' },
    }
    const value = { channel }
    const expected = {
      title: 'Podcast 2.0 Feed',
      link: 'https://example.com',
      podcast: {
        guid: 'podcast-feed-guid-123',
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle media namespace', () => {
    const channel = {
      title: { '#text': 'Media Feed' },
      link: { '#text': 'https://example.com' },
      'media:copyright': { '#text': '2024 Example Corp' },
    }
    const value = { channel }
    const expected = {
      title: 'Media Feed',
      link: 'https://example.com',
      media: {
        copyright: { value: '2024 Example Corp' },
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle admin namespace', () => {
    const channel = {
      title: { '#text': 'Admin Feed' },
      link: { '#text': 'https://example.com' },
      'admin:errorreportsto': {
        '@rdf:resource': 'mailto:webmaster@example.com',
      },
      'admin:generatoragent': {
        '@rdf:resource': 'https://example.com/generator?v=3.2',
      },
    }
    const value = { channel }
    const expected = {
      title: 'Admin Feed',
      link: 'https://example.com',
      admin: {
        errorReportsTo: 'mailto:webmaster@example.com',
        generatorAgent: 'https://example.com/generator?v=3.2',
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle source namespace', () => {
    const channel = {
      title: { '#text': 'Source Feed' },
      link: { '#text': 'https://example.com' },
      'source:account': { '@service': 'twitter', '#text': 'johndoe' },
      'source:blogroll': { '#text': 'https://example.com/blogroll.opml' },
      'source:localtime': { '#text': '2024-01-15 10:30:00' },
    }
    const value = { channel }
    const expected = {
      title: 'Source Feed',
      link: 'https://example.com',
      sourceNs: {
        accounts: [{ service: 'twitter', value: 'johndoe' }],
        blogroll: 'https://example.com/blogroll.opml',
        localTime: '2024-01-15 10:30:00',
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should handle georss namespace', () => {
    const channel = {
      title: { '#text': 'Location Feed' },
      link: { '#text': 'https://example.com' },
      'georss:point': { '#text': '37.7749 -122.4194' },
    }
    const value = { channel }
    const expected = {
      title: 'Location Feed',
      link: 'https://example.com',
      georss: {
        point: { lat: 37.7749, lng: -122.4194 },
      },
    }

    expect(parseFeed(value)).toEqual(expected)
  })

  it('should parse managingEditor with name and email (RFC 2822 format)', () => {
    const value = { channel: { managingeditor: { '#text': 'editor@example.com (Editor Name)' } } }
    const expected = {
      email: 'editor@example.com',
      name: 'Editor Name',
    }

    const managingEditor = parseFeed(value)?.managingEditor
    expect(managingEditor).toEqual(expected)
  })

  it('should parse webMaster with name and email (RFC 2822 format)', () => {
    const value = { channel: { webmaster: { '#text': 'webmaster@example.com (Webmaster Name)' } } }
    const expected = {
      email: 'webmaster@example.com',
      name: 'Webmaster Name',
    }

    const webMaster = parseFeed(value)?.webMaster
    expect(webMaster).toEqual(expected)
  })
})

describe('retrieveImage', () => {
  it('should retrieve image from channel', () => {
    const value = {
      channel: {
        image: {
          url: 'https://example.com/image.jpg',
          title: 'Channel Image',
        },
      },
    }
    const expected = {
      url: 'https://example.com/image.jpg',
      title: 'Channel Image',
    }

    expect(retrieveImage(value)).toEqual(expected)
  })

  it('should retrieve image from root when channel has no image', () => {
    const value = {
      channel: {
        title: 'Feed Title',
      },
      image: {
        url: 'https://example.com/outside.jpg',
        title: 'Outside Image',
      },
    }
    const expected = {
      url: 'https://example.com/outside.jpg',
      title: 'Outside Image',
    }

    expect(retrieveImage(value)).toEqual(expected)
  })

  it('should prefer channel image over root image', () => {
    const value = {
      channel: {
        image: {
          url: 'https://example.com/channel.jpg',
          title: 'Channel Image',
        },
      },
      image: {
        url: 'https://example.com/outside.jpg',
        title: 'Outside Image',
      },
    }
    const expected = {
      url: 'https://example.com/channel.jpg',
      title: 'Channel Image',
    }

    expect(retrieveImage(value)).toEqual(expected)
  })

  it('should return undefined when no image exists', () => {
    expect(retrieveImage({ channel: {} })).toBeUndefined()
    expect(retrieveImage({})).toBeUndefined()
    expect(retrieveImage(undefined)).toBeUndefined()
  })
})

describe('retrieveTextInput', () => {
  it('should retrieve textInput from channel', () => {
    const value = {
      channel: {
        textinput: {
          title: 'Search',
          name: 'q',
        },
      },
    }
    const expected = {
      title: 'Search',
      name: 'q',
    }

    expect(retrieveTextInput(value)).toEqual(expected)
  })

  it('should retrieve textInput from root when channel has no textInput', () => {
    const value = {
      channel: {
        title: 'Feed Title',
      },
      textinput: {
        title: 'Outside Search',
        name: 'query',
      },
    }
    const expected = {
      title: 'Outside Search',
      name: 'query',
    }

    expect(retrieveTextInput(value)).toEqual(expected)
  })

  it('should prefer channel textInput over root textInput', () => {
    const value = {
      channel: {
        textinput: {
          title: 'Channel Search',
          name: 'q',
        },
      },
      textinput: {
        title: 'Outside Search',
        name: 'query',
      },
    }
    const expected = {
      title: 'Channel Search',
      name: 'q',
    }

    expect(retrieveTextInput(value)).toEqual(expected)
  })

  it('should return undefined when no textInput exists', () => {
    expect(retrieveTextInput({ channel: {} })).toBeUndefined()
    expect(retrieveTextInput({})).toBeUndefined()
    expect(retrieveTextInput(undefined)).toBeUndefined()
  })
})

describe('retrieveItems', () => {
  it('should retrieve items from channel', () => {
    const value = {
      channel: {
        item: [{ title: 'Item 1' }, { title: 'Item 2' }],
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from root when channel has no items', () => {
    const value = {
      channel: {
        title: 'Feed Title',
      },
      item: [{ title: 'Outside Item 1' }, { title: 'Outside Item 2' }],
    }
    const expected = [{ title: 'Outside Item 1' }, { title: 'Outside Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should prefer channel items over root items', () => {
    const value = {
      channel: {
        item: { title: 'Channel Item' },
      },
      item: { title: 'Outside Item' },
    }
    const expected = [{ title: 'Channel Item' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from a div in channel', () => {
    const value = {
      channel: {
        div: { item: [{ title: 'Item 1' }, { title: 'Item 2' }] },
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from a div nested in a div in channel', () => {
    const value = {
      channel: {
        div: { div: { item: [{ title: 'Item 1' }, { title: 'Item 2' }] } },
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from an items element in channel', () => {
    const value = {
      channel: {
        items: { item: [{ title: 'Item 1' }, { title: 'Item 2' }] },
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should prefer channel items over wrapped items', () => {
    const value = {
      channel: {
        item: { title: 'Channel Item' },
        div: { item: { title: 'Wrapped Item' } },
      },
    }
    const expected = [{ title: 'Channel Item' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should limit wrapped items to maxItems when option is set', () => {
    const value = {
      channel: {
        div: { item: [{ title: 'Item 1' }, { title: 'Item 2' }] },
      },
    }
    const options = { maxItems: 1 }
    const expected = [{ title: 'Item 1' }]

    expect(retrieveItems(value, options)).toEqual(expected)
  })

  it('should retrieve items from every wrapper with the same name', () => {
    const value = {
      channel: {
        div: ['Related', { item: { title: 'Item 1' } }, { item: { title: 'Item 2' } }],
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from every nested wrapper', () => {
    const value = {
      channel: {
        div: [
          { div: ['Related', { item: { title: 'Item 1' } }] },
          { div: { item: { title: 'Item 2' } } },
        ],
      },
    }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should retrieve items from next wrapper when the first one holds an empty item', () => {
    const value = {
      channel: {
        div: { item: '' },
        items: { item: { title: 'Item 1' } },
      },
    }
    const expected = [{ title: 'Item 1' }]

    expect(retrieveItems(value)).toEqual(expected)
  })

  it('should not retrieve wrapped items when maxItems leaves only an empty channel item', () => {
    const value = {
      channel: {
        item: ['', { title: 'Channel Item' }],
        div: { item: { title: 'Wrapped Item' } },
      },
    }
    const options = { maxItems: 1 }

    expect(retrieveItems(value, options)).toBeUndefined()
  })

  it('should not retrieve wrapped items when maxItems leaves only an empty root item', () => {
    const value = {
      channel: {
        div: { item: { title: 'Wrapped Item' } },
      },
      item: ['', { title: 'Outside Item' }],
    }
    const options = { maxItems: 1 }

    expect(retrieveItems(value, options)).toBeUndefined()
  })

  it('should not move to next wrapper when maxItems leaves only an empty item', () => {
    const value = {
      channel: {
        div: { item: ['', { title: 'Item 1' }] },
        items: { item: { title: 'Item 2' } },
      },
    }
    const options = { maxItems: 1 }

    expect(retrieveItems(value, options)).toBeUndefined()
  })

  it('should not retrieve namespaced items from a wrapper', () => {
    const value = {
      channel: {
        div: { 'image:item': { title: 'Image' } },
      },
    }

    expect(retrieveItems(value)).toBeUndefined()
  })

  it('should not retrieve items from other elements in channel', () => {
    const value = {
      channel: {
        playlists: { item: { title: 'Playlist' } },
      },
    }

    expect(retrieveItems(value)).toBeUndefined()
  })

  it('should limit items to maxItems when option is set', () => {
    const value = {
      channel: {
        item: [{ title: 'Item 1' }, { title: 'Item 2' }, { title: 'Item 3' }],
      },
    }
    const options = { maxItems: 2 }
    const expected = [{ title: 'Item 1' }, { title: 'Item 2' }]

    expect(retrieveItems(value, options)).toEqual(expected)
  })

  it('should return undefined when maxItems is 0', () => {
    const value = {
      channel: {
        item: [{ title: 'Item 1' }],
      },
    }
    const options = { maxItems: 0 }

    expect(retrieveItems(value, options)).toBeUndefined()
  })

  it('should return undefined when no items exist', () => {
    expect(retrieveItems({ channel: {} })).toBeUndefined()
    expect(retrieveItems({})).toBeUndefined()
    expect(retrieveItems(undefined)).toBeUndefined()
  })
})

describe('retrieveFeed', () => {
  const expectedFull = {
    title: 'Feed Title',
    link: 'https://example.com',
  }

  it('should retrieve feed with only required fields (with #text)', () => {
    const value = {
      rss: {
        channel: {
          title: { '#text': 'Feed Title' },
          link: { '#text': 'https://example.com' },
        },
      },
    }

    expect(retrieveFeed(value)).toEqual(expectedFull)
  })

  it('should retrieve feed with only required fields (without #text)', () => {
    const value = {
      rss: {
        channel: {
          title: 'Feed Title',
          link: 'https://example.com',
        },
      },
    }

    expect(retrieveFeed(value)).toEqual(expectedFull)
  })

  it('should retrieve feed with only required fields (with array of values)', () => {
    const value = {
      rss: {
        channel: [
          {
            title: 'Feed Title',
            link: 'https://example.com',
          },
          {
            title: 'Feed Title 2',
            link: 'https://example.com/2',
          },
        ],
      },
    }

    expect(retrieveFeed(value)).toEqual(expectedFull)
  })

  describe('lenient parsing', () => {
    it('should use items placed outside channel as fallback', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
          },
          item: [{ title: 'Outside Item 1' }, { title: 'Outside Item 2' }],
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        items: [{ title: 'Outside Item 1' }, { title: 'Outside Item 2' }],
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })

    it('should prefer channel items over outside items', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
            item: { title: 'Channel Item' },
          },
          item: { title: 'Outside Item' },
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        items: [{ title: 'Channel Item' }],
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })

    it('should use image placed outside channel as fallback', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
          },
          image: {
            url: 'https://example.com/image.jpg',
            title: 'Outside Image',
          },
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        image: {
          url: 'https://example.com/image.jpg',
          title: 'Outside Image',
        },
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })

    it('should prefer channel image over outside image', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
            image: {
              url: 'https://example.com/channel-image.jpg',
              title: 'Channel Image',
            },
          },
          image: {
            url: 'https://example.com/outside-image.jpg',
            title: 'Outside Image',
          },
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        image: {
          url: 'https://example.com/channel-image.jpg',
          title: 'Channel Image',
        },
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })

    it('should use textInput placed outside channel as fallback', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
          },
          textinput: {
            title: 'Search',
            name: 'q',
            link: 'https://example.com/search',
          },
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        textInput: {
          title: 'Search',
          name: 'q',
          link: 'https://example.com/search',
        },
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })

    it('should prefer channel textInput over outside textInput', () => {
      const value = {
        rss: {
          channel: {
            title: 'Feed Title',
            link: 'https://example.com',
            textinput: {
              title: 'Channel Search',
              name: 'q',
            },
          },
          textinput: {
            title: 'Outside Search',
            name: 'query',
          },
        },
      }
      const expected = {
        title: 'Feed Title',
        link: 'https://example.com',
        textInput: {
          title: 'Channel Search',
          name: 'q',
        },
      }

      expect(retrieveFeed(value)).toEqual(expected)
    })
  })
})
