/**
 * 九键输入法设置存储
 */
import storage from '@system.storage'

// 设置存储 key
const SETTINGS_KEY = 'NineKey_Settings'

// 模块级缓存：保存后立即可同步读取
let settingsCache = { candMax: 5, vibrate: true }

/**
 * 读取九键设置（默认 {candMax: 5, vibrate: true}）
 */
export function loadNineSettings(cb) {
  storage.get({
    key: SETTINGS_KEY,
    success: (data) => {
      let s = { candMax: 5, vibrate: true }
      if (data != undefined && data != '') {
        try {
          s = JSON.parse(data)
        } catch (e) {
          s = { candMax: 5, vibrate: true }
        }
      }
      if (typeof s.candMax !== 'number') { s.candMax = 5 }
      if (typeof s.vibrate !== 'boolean') { s.vibrate = true }
      settingsCache = s
      cb(s)
    },
    fail: () => {
      settingsCache = { candMax: 5, vibrate: true }
      cb({ candMax: 5, vibrate: true })
    }
  })
}

/**
 * 同步读取候选数（组件无生命周期回调，用缓存读最新值）
 */
export function getCandMaxSync() {
  const v = settingsCache.candMax
  return typeof v === 'number' ? v : 5
}

/**
 * 同步读取按键振动开关
 */
export function getVibrateSync() {
  return settingsCache.vibrate !== false
}

/**
 * 保存九键设置
 */
export function saveNineSettings(s) {
  settingsCache = s
  storage.set({
    key: SETTINGS_KEY,
    value: JSON.stringify(s),
    success: function () {
      console.log('ninekey settings saved')
    },
    fail: function (data, code) {
      console.log('ninekey settings save fail, code = ' + code)
    }
  })
}
