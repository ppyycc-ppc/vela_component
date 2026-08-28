/**
 * 输入法引擎全局挂载（官方「使用全局方法」最佳实践）
 * 所有共享模块（词典、模板、识别、记忆、设置、共享文本、符号）统一在 app.ux
 * 引入一次挂到 global.$ime。页面/组件不再做共享模块的文件 import——
 * 避免 aiot 构建内联巨包（1MB+ 页面崩溃）、避免组件跨目录 import 失效，
 * 同时保证所有模块共享同一份状态（缓存互通）。
 */
import { SimpleInputMethod } from './dict/dicUtil'
import { expandDigits, firstSyllable, firstSyllableDigits } from './dict/t9'
import { expandKana, kanaDisplay, kanaCandidates, segmentKana, ROMAJI_KANA } from './dict/kana'
// 手写相关模块（recognizer/templates/imeState）已归档至 handwrite_archive/scripts，不再挂载
import { loadNineSettings, getCandMaxSync, saveNineSettings, getVibrateSync } from './ninekeySettings'
import { loadNineMemory, boost, sortByMemory, flushNineMemory, clearNineMemory } from './nineMemory'
import { SYMBOLS } from './symbols'

global.$ime = {
  // 词典引擎 + T9 + 假名
  SimpleInputMethod: SimpleInputMethod,
  expandDigits: expandDigits,
  firstSyllable: firstSyllable,
  firstSyllableDigits: firstSyllableDigits,
  expandKana: expandKana,
  kanaDisplay: kanaDisplay,
  kanaCandidates: kanaCandidates,
  segmentKana: segmentKana,
  ROMAJI_KANA: ROMAJI_KANA,
  // 九键设置 / 记忆 / 符号
  loadNineSettings: loadNineSettings,
  getCandMaxSync: getCandMaxSync,
  saveNineSettings: saveNineSettings,
  getVibrateSync: getVibrateSync,
  loadNineMemory: loadNineMemory,
  boost: boost,
  sortByMemory: sortByMemory,
  flushNineMemory: flushNineMemory,
  clearNineMemory: clearNineMemory,
  SYMBOLS: SYMBOLS
}
