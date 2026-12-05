import type { SelectOption } from '@/components/field/SelectInput.tsx'

/** Officially assigned ISO 3166-1 alpha-2 codes. */
const COUNTRY_CODES = `
  AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
  BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS
  BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN
  CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE
  EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF
  GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM
  HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM
  JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC
  LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK
  ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA
  NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG
  PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
  SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS
  ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO
  TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
  VN VU WF WS YE YT ZA ZM ZW
`
  .trim()
  .split(/\s+/)

/** Listed first: most animals and adopters live in the DACH region. */
const PREFERRED_COUNTRIES = ['DE', 'AT', 'CH']

const displayNames = new Intl.DisplayNames(['de'], { type: 'region' })

/** The German name of a country code; anything else is returned as is. */
export function countryName(code: string): string {
  try {
    return displayNames.of(code) ?? code
  } catch {
    // Intl throws for values that are no region code, e.g. old free text.
    return code
  }
}

/**
 * Every country as a select option with its German name, Germany, Austria
 * and Switzerland first and the rest alphabetically.
 */
export const COUNTRY_OPTIONS: SelectOption[] = [
  ...PREFERRED_COUNTRIES.map((code) => ({
    value: code,
    label: countryName(code),
  })),
  ...COUNTRY_CODES.filter((code) => !PREFERRED_COUNTRIES.includes(code))
    .map((code) => ({ value: code, label: countryName(code) }))
    .sort((a, b) => a.label.localeCompare(b.label, 'de')),
]
