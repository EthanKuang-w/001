# IELTS Study App

一个基于 Next.js 14、React、TypeScript 和 Tailwind CSS 的模块化 IELTS 学习应用。

当前版本采用本地优先架构：课程内容来自仓库内的静态数据，阅读词汇进度自动保存在浏览器 `localStorage`，不依赖数据库或账号系统。

## 本地开发与验证

```powershell
npm install
npm run dev
```

打开 http://localhost:3000。提交前可运行：

```powershell
npm run typecheck
npm test
npm run build
```

## 主要功能

- `/`：首页与真实阅读词汇进度
- `/vocabulary`：20 天阅读词汇辨认，每天 3 个阅读单元
- `/typing`：每日单词听写与困难词义练习
- `/listening`、`/reading`、`/writing`、`/speaking`：四项技能练习
- `/messages`、`/scoring`、`/progress`：消息、评分和学习统计

## 数据与持久化

阅读词汇数据位于 `public/content/reading-vocabulary/`。学习位置、学生输入和“不认识”记录保存在当前浏览器的以下键中：

```text
ielts-reading-vocabulary-progress-v1
ielts-reading-vocabulary-responses-v1
```

刷新、关闭浏览器或重启电脑后仍可恢复；不同设备之间不会自动同步。其他尚未持久化的演示功能使用 Zustand 或模拟 API 状态。

## Windows 便携版

```powershell
npm run build
powershell -ExecutionPolicy Bypass -File scripts/build-portable-release.ps1
```

输出位于 `release/IELTS-Study-App/`。只需复制这个文件夹；使用者双击 `Open-IELTS-App.cmd` 即可打开，不需要安装 Node.js 或数据库。`Close-IELTS-App.cmd` 用于关闭后台服务。

## 项目结构

```text
src/app/          Next.js 路由薄入口
src/features/     各学习功能的组件和状态逻辑
src/components/   共享界面组件
src/data/         演示内容与公共常量
src/lib/          日期、评分等纯函数
src/server/       Next.js API 使用的模拟服务
public/content/   运行时读取的本地课程数据
content-source/   原始 PDF、音频和题目素材，不参与运行
scripts/          内容导入和便携版构建脚本
```

## 当前边界

- 没有数据库、账号登录或跨设备同步。
- 口语反馈目前是模拟评分。
- `content-source/` 是原始材料存档，不会被运行中的应用读取。
