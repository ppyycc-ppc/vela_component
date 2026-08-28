/**
 * 五十音假名表：romaji → 平假名 + 片假名（46 音，共 92 假名）
 * 供添加字符页的「仮」模式做九键罗马音输入选字。
 */
export const ROMAJI_KANA = {
  a: 'あア', i: 'いイ', u: 'うウ', e: 'えエ', o: 'おオ',
  ka: 'かカ', ki: 'きキ', ku: 'くク', ke: 'けケ', ko: 'こコ',
  sa: 'さサ', shi: 'しシ', su: 'すス', se: 'せセ', so: 'そソ',
  ta: 'たタ', chi: 'ちチ', tsu: 'つツ', te: 'てテ', to: 'とト',
  na: 'なナ', ni: 'にニ', nu: 'ぬヌ', ne: 'ねネ', no: 'のノ',
  ha: 'はハ', hi: 'ひヒ', fu: 'ふフ', he: 'へヘ', ho: 'ほホ',
  ma: 'まマ', mi: 'みミ', mu: 'むム', me: 'めメ', mo: 'もモ',
  ya: 'やヤ', yu: 'ゆユ', yo: 'よヨ',
  ra: 'らラ', ri: 'りリ', ru: 'るル', re: 'れレ', ro: 'ろロ',
  wa: 'わワ', wo: 'をヲ', n: 'んン'
}

const DIGIT_LETTERS = {
  2: 'abc',
  3: 'def',
  4: 'ghi',
  5: 'jkl',
  6: 'mno',
  7: 'pqrs',
  8: 'tuv',
  9: 'wxyz'
}

const KANA_SET = new Set(Object.keys(ROMAJI_KANA))

// 全部假名音节前缀（剪枝用）
const KANA_PREFIX = new Set()
KANA_SET.forEach((s) => {
  for (let l = 1; l <= s.length; l++) {
    KANA_PREFIX.add(s.substr(0, l))
  }
})

// 可延伸性检查：完整段必须在假名音节表，残段必须是某音节前缀
function extensible(s) {
  let i = 0
  while (i < s.length) {
    let matched = ''
    for (let len = Math.min(3, s.length - i); len >= 1; len--) {
      const sub = s.substr(i, len)
      if (KANA_SET.has(sub)) {
        matched = sub
        break
      }
    }
    if (!matched) break
    i += matched.length
  }
  const rest = s.substr(i)
  if (!rest) return true
  return rest.length <= 3 && KANA_PREFIX.has(rest)
}

// 数字串 → 罗马音串候选（最多 12 条，完整单音节优先）
export function expandKana(digits) {
  if (!digits) return []
  let stack = ['']
  for (let i = 0; i < digits.length; i++) {
    const letters = DIGIT_LETTERS[digits[i]]
    if (!letters) return []
    const next = []
    for (let j = 0; j < stack.length; j++) {
      const p = stack[j]
      for (let k = 0; k < letters.length; k++) {
        const cand = p + letters[k]
        if (extensible(cand)) next.push(cand)
      }
    }
    if (next.length === 0) return []
    if (next.length > 60) next.length = 60
    stack = next
  }
  const scored = []
  for (let i = 0; i < stack.length; i++) {
    const s = stack[i]
    scored.push({ s: s, score: KANA_SET.has(s) ? 100 : 0 })
  }
  scored.sort((a, b) => b.score - a.score)
  const out = []
  for (let i = 0; i < scored.length && out.length < 12; i++) {
    out.push(scored[i].s)
  }
  return out
}

// 贪心切分为音节数组
export function segmentKana(s) {
  const segs = []
  let i = 0
  while (i < s.length) {
    let matched = ''
    for (let len = Math.min(3, s.length - i); len >= 1; len--) {
      const sub = s.substr(i, len)
      if (KANA_SET.has(sub)) {
        matched = sub
        break
      }
    }
    if (!matched) break
    segs.push(matched)
    i += matched.length
  }
  return segs
}

// 显示串："kawaii" → "ka'wa'i'i"
export function kanaDisplay(s) {
  const segs = segmentKana(s)
  return segs.length >= 2 ? segs.join("'") : s
}

// 候选假名：展开每个音节的平假名 + 片假名（最多 10 个）
export function kanaCandidates(s) {
  const segs = segmentKana(s)
  const out = []
  for (let i = 0; i < segs.length && out.length < 10; i++) {
    const pair = ROMAJI_KANA[segs[i]]
    if (pair) {
      for (let j = 0; j < pair.length && out.length < 10; j++) {
        out.push(pair[j])
      }
    }
  }
  return out
}
