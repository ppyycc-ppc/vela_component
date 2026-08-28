/**
 * 九键输入记忆：每次选中词/字时加权，高频候选自动提前。
 * 结构：扁平 {词或字: 分数}，容量上限 256 条（超限淘汰最低分）；
 * 加权 +1（饱和上限 1000），排序按分数降序、同分保持原顺序。
 * 持久化：1.5s 防抖保存 + onHide 时立即落盘。
 */
import storage from '@system.storage'

const MEM_KEY = 'NineKey_Memory'
const MAX_ENTRIES = 256
const SCORE_CAP = 1000

let mem = null
let loaded = false
let dirty = false
let saveTimer = null

/**
 * 加载记忆（页面 onInit 调用一次）
 */
export function loadNineMemory(cb) {
  storage.get({
    key: MEM_KEY,
    success: (data) => {
      let m = {}
      if (data != undefined && data != '') {
        try {
          m = JSON.parse(data) || {}
        } catch (e) {
          m = {}
        }
      }
      mem = m
      loaded = true
      if (cb) cb(m)
    },
    fail: () => {
      mem = {}
      loaded = true
      if (cb) cb({})
    }
  })
}

/**
 * 取记忆分数（未加载时返回 0，不排序）
 */
export function getScore(key) {
  if (!mem) return 0
  const s = mem[key]
  return typeof s === 'number' ? s : 0
}

/**
 * 加权一次（选中词/字时调用）
 */
export function boost(key) {
  if (!key || !loaded) return
  if (!mem) mem = {}
  const cur = mem[key]
  if (cur) {
    mem[key] = cur < SCORE_CAP ? cur + 1 : SCORE_CAP
  } else {
    // 容量控制：超限时淘汰最低分条目
    const keys = Object.keys(mem)
    if (keys.length >= MAX_ENTRIES) {
      let minK = null
      let minV = -1
      for (let i = 0; i < keys.length; i++) {
        const v = mem[keys[i]]
        if (minK === null || v < minV) {
          minV = v
          minK = keys[i]
        }
      }
      if (minK !== null) {
        delete mem[minK]
      }
    }
    mem[key] = 1
  }
  scheduleSave()
}

function scheduleSave() {
  dirty = true
  if (saveTimer) {
    clearTimeout(saveTimer)
  }
  saveTimer = setTimeout(() => {
    flush()
  }, 1500)
}

function flush() {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  if (!dirty || !mem) return
  dirty = false
  storage.set({
    key: MEM_KEY,
    value: JSON.stringify(mem),
    success: function () {},
    fail: function () {}
  })
}

/**
 * 立即落盘（页面 onHide 时调用）
 */
export function flushNineMemory() {
  flush()
}

/**
 * 清空输入权重（恢复默认候选排序）
 */
export function clearNineMemory() {
  mem = {}
  loaded = true
  dirty = false
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = null
  }
  storage.set({
    key: MEM_KEY,
    value: '{}',
    success: function () {},
    fail: function () {}
  })
}

/**
 * 按记忆分数降序排序候选（同分保持原顺序，下标稳定化）。
 * list 为字符串数组时直接以字符串为 key；也可传 keyOf 提取 key。
 */
export function sortByMemory(list, keyOf) {
  if (!mem || !list) return list
  const n = list.length
  if (n <= 1) return list
  const scored = []
  for (let i = 0; i < n; i++) {
    const k = keyOf ? keyOf(list[i]) : list[i]
    scored.push({ v: list[i], s: getScore(k), i: i })
  }
  scored.sort((a, b) => (b.s - a.s) || (a.i - b.i))
  const out = []
  for (let i = 0; i < n; i++) {
    out.push(scored[i].v)
  }
  return out
}
