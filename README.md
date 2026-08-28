![预览图1](a.png)
![预览图2](b.png)
# vela_component

第三方输入法组件（引用部分 Vela_input_method 组件的内容）

## 使用方式

### 下载项目代码
```bash
https://github.com/ppyycc-ppc/vela_component.git
```

### 拷贝组件本体
复制文件夹 components 至你的项目的 src 文件夹下，以自定义组件形式引用并使用组件 ime。

---

# 组件详情

## 组件名称

ime

## 组件概览

支持九键及 26 键输入方式，支持 中 （拼音） / 英 / 日 （罗马音） 三种语言输入方式，其中词库直接引用了 Vela_input_method 里的词库源文件及部分构建文件。由于缺乏实机检验，目前仅能适配方屏手环（ 336px * 480px ）。

## 组件特性

由于内部已经集成了切换输入法、振动、记忆存储等功能，请您在使用时务必确保 mainfest.js 文件中声明 system.storage 及 system.vibrator 接口

```js
{
  ...
  
  "features": [
    ...
    
    {
      "name": "system.storage"
    },
    {
      "name": "system.vibrator"
    }
    
  ],
  
  ...
}
```

## 组件事件

组件已经集成了大部分功能，因此您仅需要按需调用接口即可实现调用输入法输入内容，其余情况可按需调整项目代码。

| 事件 | 参数 | 描述 |
| --------  | :-----  | :---- |
| ondone | { detail: { text: string } } | 当输入法组件按下 “ 完成 ” 时调用，返回输入法内部输入的最终内容 |
| ontextchange | { detail: { text: string } } | 输入内容变化时实时回调 |

需要注意的是，由于组件为独占全屏大小，调用 ontextchange 时可能没有显著效果，开发者们可以用该接口输出测试文本到控制台，一般情况下使用 ondone 获取最终输出内容即可。

---

# 事例代码

```html
<!--
  ============================================================
  接入步骤（任意页面照抄即可）：
  1. 引入组件：<import name="ime" src="../../components/ime/index.ux"></import>
  2. 渲染组件：<ime if="{{showIme}}" done="onDone" ondone="onDone"
                     textchange="onTextChange" ontextchange="onTextChange"></ime>
     - if 渲染即「开启输入法」，关闭组件即「隐藏输入法」；
     - done / ondone 双形式绑定兼容不同设备的事件命名约定。
  3. 接口回调：
     - done       ：点「完成」后触发，e.detail.text 为最终输入内容（本页 onDone 演示）；
     - textchange ：每次内容变更实时触发，e.detail.text 为当前内容（本页 onTextChange 演示）。
  ============================================================
-->
<import name="ime" src="../../components/ime/index.ux"></import>
<template>
  <div class="page">
    <!-- 应用入口页（无返回按钮） -->
    <div class="titlebar">
      <text class="title">输入法组件示例</text>
    </div>

    <!-- 说明 -->
    <text class="demo-label">26 键 / 九键 · 中 / 日 / 英</text>
    <text class="demo-desc">开启输入法 → 输入 → 点「完成」取回内容</text>

    <!-- 获取到的内容（done 接口） -->
    <div class="demo-box demo-box-1">
      <text class="demo-box-title">获取输入内容（done 事件）</text>
      <text class="demo-text">{{gotText}}</text>
    </div>

    <!-- 实时内容（textchange 接口） -->
    <div class="demo-box demo-box-2">
      <text class="demo-box-title">实时内容（textchange 事件）</text>
      <text class="demo-text demo-text-live">{{liveText}}</text>
    </div>

    <!-- 接口调用：开启输入法（showIme = true 即渲染组件） -->
    <div class="open-btn" onclick="openIme">
      <text class="open-text">开启输入法</text>
    </div>

    <!-- 输入法组件本体 -->
    <ime if="{{showIme}}" ondone="onDone"
         ontextchange="onTextChange"></ime>
  </div>
</template>

<script>
  export default {
    private: {
      showIme: false,
      gotText: '（尚未完成输入）',
      liveText: '（尚未输入）'
    },
    // 接口 1：开启输入法（渲染组件即开启）
    openIme() {
      this.showIme = true
    },
    // 接口 2：完成回调，e.detail.text 为最终输入内容；随后隐藏组件
    onDone(e) {
      this.showIme = false
      this.gotText = e.detail.text || ''
    },
    // 接口 3：内容实时变化回调，e.detail.text 为当前内容
    onTextChange(e) {
      this.liveText = e.detail.text || ''
    }
  }
</script>

<style>
  .page {
    width: 336px;
    height: 480px;
    position: absolute;
  }

  .titlebar {
    width: 336px;
    height: 92px;
    position: absolute;
    left: 0;
    top: 0;
    background-color: #0b0b0f;
  }

  .title {
    width: 336px;
    height: 34px;
    position: absolute;
    left: 0;
    top: 12px;
    font-size: 24px;
    font-weight: 700;
    color: #ffffff;
    text-align: center;
  }

  .demo-label {
    width: 320px;
    height: 26px;
    position: absolute;
    left: 8px;
    top: 104px;
    font-size: 20px;
    font-weight: bold;
    color: #ffcc00;
  }

  .demo-desc {
    width: 320px;
    height: 18px;
    position: absolute;
    left: 8px;
    top: 132px;
    font-size: 12px;
    color: #8a8a93;
  }

  .demo-box {
    width: 320px;
    height: 84px;
    position: absolute;
    left: 8px;
    border-radius: 16px;
    background-color: #1a1a22;
    flex-direction: column;
    padding: 12px;
  }

  .demo-box-1 {
    top: 160px;
  }

  .demo-box-2 {
    top: 256px;
  }

  .demo-box-title {
    font-size: 13px;
    color: #00d0ff;
  }

  .demo-text {
    margin-top: 8px;
    font-size: 20px;
    color: #00e07a;
  }

  .demo-text-live {
    font-size: 16px;
    color: #c8c8d0;
  }

  .open-btn {
    width: 200px;
    height: 56px;
    position: absolute;
    left: 68px;
    top: 370px;
    border-radius: 18px;
    background-color: #14331f;
    align-items: center;
    justify-content: center;
  }

  .open-text {
    font-size: 22px;
    font-weight: bold;
    color: #00e07a;
  }
</style>

```
