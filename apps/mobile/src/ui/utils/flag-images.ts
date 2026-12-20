// Source: lipis/flag-icons v7.9.0 (MIT) — flags/4x3/, converted to PNG 96×72px
import type { ImageSourcePropType } from 'react-native'

const FLAG_IMAGES: Record<string, ImageSourcePropType> = {
  af: require('../../assets/flags/af.png'),
  al: require('../../assets/flags/al.png'),
  am: require('../../assets/flags/am.png'),
  az: require('../../assets/flags/az.png'),
  ba: require('../../assets/flags/ba.png'),
  bd: require('../../assets/flags/bd.png'),
  bg: require('../../assets/flags/bg.png'),
  by: require('../../assets/flags/by.png'),
  cn: require('../../assets/flags/cn.png'),
  cz: require('../../assets/flags/cz.png'),
  de: require('../../assets/flags/de.png'),
  dk: require('../../assets/flags/dk.png'),
  ee: require('../../assets/flags/ee.png'),
  es: require('../../assets/flags/es.png'),
  et: require('../../assets/flags/et.png'),
  fi: require('../../assets/flags/fi.png'),
  fr: require('../../assets/flags/fr.png'),
  gb: require('../../assets/flags/gb.png'),
  ge: require('../../assets/flags/ge.png'),
  gr: require('../../assets/flags/gr.png'),
  hr: require('../../assets/flags/hr.png'),
  ht: require('../../assets/flags/ht.png'),
  hu: require('../../assets/flags/hu.png'),
  id: require('../../assets/flags/id.png'),
  ie: require('../../assets/flags/ie.png'),
  il: require('../../assets/flags/il.png'),
  in: require('../../assets/flags/in.png'),
  ir: require('../../assets/flags/ir.png'),
  is: require('../../assets/flags/is.png'),
  it: require('../../assets/flags/it.png'),
  jp: require('../../assets/flags/jp.png'),
  ke: require('../../assets/flags/ke.png'),
  kg: require('../../assets/flags/kg.png'),
  kh: require('../../assets/flags/kh.png'),
  kr: require('../../assets/flags/kr.png'),
  kz: require('../../assets/flags/kz.png'),
  la: require('../../assets/flags/la.png'),
  lk: require('../../assets/flags/lk.png'),
  ls: require('../../assets/flags/ls.png'),
  lt: require('../../assets/flags/lt.png'),
  lu: require('../../assets/flags/lu.png'),
  lv: require('../../assets/flags/lv.png'),
  mg: require('../../assets/flags/mg.png'),
  mk: require('../../assets/flags/mk.png'),
  mm: require('../../assets/flags/mm.png'),
  mn: require('../../assets/flags/mn.png'),
  mt: require('../../assets/flags/mt.png'),
  mw: require('../../assets/flags/mw.png'),
  my: require('../../assets/flags/my.png'),
  ng: require('../../assets/flags/ng.png'),
  nl: require('../../assets/flags/nl.png'),
  no: require('../../assets/flags/no.png'),
  np: require('../../assets/flags/np.png'),
  nz: require('../../assets/flags/nz.png'),
  ph: require('../../assets/flags/ph.png'),
  pk: require('../../assets/flags/pk.png'),
  pl: require('../../assets/flags/pl.png'),
  pt: require('../../assets/flags/pt.png'),
  ro: require('../../assets/flags/ro.png'),
  rs: require('../../assets/flags/rs.png'),
  ru: require('../../assets/flags/ru.png'),
  rw: require('../../assets/flags/rw.png'),
  sa: require('../../assets/flags/sa.png'),
  se: require('../../assets/flags/se.png'),
  si: require('../../assets/flags/si.png'),
  sk: require('../../assets/flags/sk.png'),
  so: require('../../assets/flags/so.png'),
  tj: require('../../assets/flags/tj.png'),
  th: require('../../assets/flags/th.png'),
  tm: require('../../assets/flags/tm.png'),
  tr: require('../../assets/flags/tr.png'),
  ua: require('../../assets/flags/ua.png'),
  us: require('../../assets/flags/us.png'),
  uz: require('../../assets/flags/uz.png'),
  vn: require('../../assets/flags/vn.png'),
  ws: require('../../assets/flags/ws.png'),
  za: require('../../assets/flags/za.png'),
  zw: require('../../assets/flags/zw.png'),
}

export function emojiToCountryCode(emoji: string): string | null {
  const codePoints = [...emoji].map((c) => c.codePointAt(0) ?? 0)
  const isRegionalIndicator = codePoints.every((cp) => cp >= 0x1f1e6 && cp <= 0x1f1ff)
  if (!isRegionalIndicator || codePoints.length !== 2) return null
  return codePoints
    .map((cp) => String.fromCodePoint(cp - 0x1f1e6 + 65))
    .join('')
    .toLowerCase()
}

export function getFlagImage(emoji: string): ImageSourcePropType | null {
  const code = emojiToCountryCode(emoji)
  if (!code) return null
  return FLAG_IMAGES[code] ?? null
}
