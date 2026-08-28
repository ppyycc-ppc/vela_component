/**
 * 九键 T9：数字串 → 拼音串候选扩展
 * 依赖 dicUtil.js 的 SimpleInputMethod（需先 initDict）。
 * 剪枝策略：逐位扩展字母组合，已切出的完整音节必须在音节表中，
 * 尾部残段必须是某合法音节的前缀（否则整支剪掉），避免 4^n 爆炸。
 */
import { SimpleInputMethod } from './dicUtil'

// 经典 T9 字母映射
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

let prefixSet = null

// 所有合法音节的全部前缀集合（剪枝用，惰性构建一次）
function ensurePrefixSet() {
  if (prefixSet) return prefixSet
  const set = SimpleInputMethod.dict.syllableSet
  prefixSet = new Set()
  set.forEach((s) => {
    for (let l = 1; l <= s.length; l++) {
      prefixSet.add(s.substr(0, l))
    }
  })
  return prefixSet
}

// 可延伸性检查：贪心切分，完整段必须在音节表，残段必须是某音节前缀
function extensible(s) {
  const set = SimpleInputMethod.dict.syllableSet
  const pre = ensurePrefixSet()
  let i = 0
  while (i < s.length) {
    let matched = ''
    for (let len = Math.min(6, s.length - i); len >= 1; len--) {
      const sub = s.substr(i, len)
      if (set.has(sub)) { matched = sub; break }
    }
    if (!matched) break
    i += matched.length
  }
  const rest = s.substr(i)
  if (!rest) return true
  return rest.length <= 6 && pre.has(rest)
}

// 数字串 → 拼音串候选（按质量排序，最多 12 条）
export function expandDigits(digits) {
  if (!digits) return []
  if (!SimpleInputMethod.dict.syllableSet) return []
  const set = SimpleInputMethod.dict.syllableSet
  const wmap = SimpleInputMethod.dict.words || {}

  let stack = ['']
  for (let i = 0; i < digits.length; i++) {
    const letters = DIGIT_LETTERS[digits[i]]
    if (!letters) return [] // 含 0/1 等非拼音键时无法扩展
    const next = []
    for (let j = 0; j < stack.length; j++) {
      const p = stack[j]
      for (let k = 0; k < letters.length; k++) {
        const cand = p + letters[k]
        if (extensible(cand)) next.push(cand)
      }
    }
    if (next.length === 0) return []
    if (next.length > 120) next.length = 120 // 安全上限
    stack = next
  }

  // 打分排序：整词命中 > 单音节 > 多音节完整切分 > 其余
  const scored = []
  for (let i = 0; i < stack.length; i++) {
    const s = stack[i]
    let score = 0
    if (wmap[s]) score += 1000
    if (set.has(s)) {
      score += 300
    } else {
      const seg = SimpleInputMethod.segmentPinyin(s)
      if (seg && !seg.rest) score += 100
      else if (seg) score += 10
    }
    scored.push({ s: s, score: score })
  }
  scored.sort((a, b) => b.score - a.score)
  const out = []
  for (let i = 0; i < scored.length && out.length < 12; i++) {
    out.push(scored[i].s)
  }
  return out
}

// 拼音串的首音节（候选字展示用）；单音节原样返回
export function firstSyllable(s) {
  const seg = SimpleInputMethod.segmentPinyin(s)
  if (seg && seg.segs && seg.segs.length > 0) return seg.segs[0]
  return s
}

// 首音节对应消费的数字位数（字母与数字一一对应）
export function firstSyllableDigits(s) {
  const seg = SimpleInputMethod.segmentPinyin(s)
  if (seg && seg.pos && seg.pos.length > 0) return seg.pos[0]
  return s.length
}
