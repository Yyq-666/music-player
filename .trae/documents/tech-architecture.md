# 音乐播放器 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart LR
    A["HTML 结构<br/>(index.html)"] --> B["CSS 样式<br/>(styles.css)"]
    A --> C["JavaScript 逻辑<br/>(script.js)"]
    C --> D["Audio API<br/>(HTMLAudioElement)"]
    C --> E["playlist 数据数组<br/>(song list)"]
    C --> F["DOM 事件<br/>(click/input/timeupdate)"]
    F --> C
    D --> C
```

## 2. 技术选型
- **前端**：纯 HTML5 + CSS3 + 原生 JavaScript（ES2020）。
- **构建**：无构建工具，直接静态文件运行。
- **样式**：原生 CSS（Flex/Grid 布局 + CSS 变量 + 关键帧动画）。
- **图标**：内联 SVG（统一线性风格，QQ 音乐风）。
- **音频源**：使用 SoundHelix 等免版权短音频作为示例曲目。

## 3. 文件结构
```
新建文件夹/
├── index.html          # 页面结构
├── styles.css          # 样式
├── script.js           # 播放器逻辑
└── .trae/documents/
    ├── prd.md
    └── tech-architecture.md
```

## 4. 核心模块设计

### 4.1 状态管理（Plain JS）
通过单一对象 `state` 管理：
- `currentIndex`：当前播放索引。
- `isPlaying`：是否播放中。
- `volume`：当前音量 (0~1)。
- `currentTime / duration`：当前时间与总时长。

### 4.2 事件绑定
- `audio.addEventListener('timeupdate', ...)`：更新进度条与时间显示。
- `audio.addEventListener('ended', ...)`：自动播放下一曲。
- 按钮 click：播放/暂停、上下曲、列表切换。
- input/change：进度条拖动、音量调节。

### 4.3 关键函数
- `loadSong(index)`：根据索引加载歌曲信息到 UI，并设置 audio.src。
- `playSong() / pauseSong()`：切换 audio 播放状态。
- `nextSong() / prevSong()`：切换索引并自动播放。
- `updateProgress(e)`：同步 audio.currentTime。
- `setVolume(v)`：设置 audio.volume。
- `renderPlaylist()`：渲染右侧列表，并处理高亮与点击。

## 5. 样式关键点
- CSS 变量统一管理颜色、圆角、阴影。
- 进度条与音量条使用 `<input type="range">` + 自定义 webkit/moz 伪类样式。
- 封面旋转通过 `@keyframes rotate` + animation-play-state 控制。
- 列表滚动条美化（`::-webkit-scrollbar`）。

## 6. 兼容性
- 现代浏览器（Chrome / Edge / Firefox / Safari 最新两个大版本）。
- HTML5 Audio 在移动端需要用户手势触发播放，符合规范。
