# Missing Semester 2026 · Pages 版

双语静态学习站，含 9 章、140 节讲义、30 道测验、20 道终端实操与 89 组原版练习导读。浏览器内运行 Fabrice Bellard 的 JSLinux。无需后端。

## 本地预览

已有 docs 目录时，在 Windows 双击「本地预览.cmd」，或在项目目录运行以下命令。启动器需要 Python 3，默认仅监听本机的 [127.0.0.1:8776](http://127.0.0.1:8776/missing-semester/)。

    python preview.py --open

Service Worker 需要 HTTPS 或本机地址。双击 docs/index.html 无法启用离线缓存。新设备首次使用时需要能访问网站。只要本机有完整 docs，启动本地预览时可以断开互联网，组件自动从站内镜像获取。

## 部署到 GitHub Pages

[进入学习站](https://codestoler.github.io/missing-semester/)。本目录下的所有本地命令都在 interactive/ 内运行。

仓库设置中选择 **Settings → Pages → Build and deployment → Source → GitHub Actions**。推送 interactive 分支将触发 [发布工作流](../.github/workflows/pages.yml)，也可以从 **Actions → Missing Semester Pages → Run workflow** 手动运行。

工作流从上游下载依赖、构建两块虚拟磁盘、跟踪真实启动、生成和校验分块，最后只发布 interactive/docs 的内容。无需提交镜像或本地构建缓存。上游 Jekyll 网站保留在 master 分支。

## 下载与离线

| 范围 | 本版大小 |
| --- | ---: |
| 前端、双语课程和终端组件 | 约 1.18 MB |
| 首次载入，含上项、内核和第一章的 Bash 环境 | 约 19 MB |
| 依次缓存九章常用工具后的累计大小 | 约 114 MB |
| 包含额外语言与容器工具的完整站点 | 约 650 MB |

按十进制 MB 计算。不同上游版本的构建结果会略有变化。第一个容量门槛针对首次载入，构建会检查初始资源小于 20,000,000 字节。GitHub Pages 的完整发布物包含延迟加载的资源。源码包不包含这些二进制文件。

- 首装后，所有讲义和题目都可离线阅读。切换章节会缓存常用工具，首次使用其他程序会补齐对应磁盘块。缺少磁盘块时终端等待联网。已经完成的分块会保留，恢复网络时自动重试，未完成的单个分块从头传输。
- 提前在右上角的下载按钮中选择「下载全部」，等到「全部已缓存」后可脱网使用完整环境。运行 Go、Rust 和 Docker Engine 时，在启动终端前勾选挂载选项。恢复旧会话时沿用之前的挂载状态。
- 课程进度、会话和缓存均保存在同一浏览器配置与站点路径中。清理站点数据会移除它们。浏览器空间不足时也可能回收缓存。外部视频、远程仓库和第三方服务仍需联网或单独的账户。
- JS 终端、插件和 Dark Modern 颜色从 jsDelivr 加载，站内有同版本备用文件。JSLinux 的 PC 运行时在构建阶段从 [Bellard 官网](https://bellard.org/jslinux/) 下载。固定资源与分块按 SHA-256 校验。虚拟机运行时只在浏览器本地访问已下载的数据。

## 终端复制粘贴

打开终端后，选中文字并点「复制」。没有选区时可在弹窗里选择当前屏幕的内容。点「粘贴」可将剪贴板文字送到终端，浏览器拒绝读取时可在弹窗中手动粘贴。

Windows 和 Linux 可使用 Ctrl+Shift+C、Ctrl+Shift+V。macOS 可使用 ⌘C、⌘V。Ctrl+C 仍用于中断终端命令。粘贴会去掉末尾换行，多行内容需确认后才会发送。

## 从源码构建

仅有源码压缩包时，推荐让 GitHub Actions 构建。在 Ubuntu 上手动构建需要 Python 3.12、Node.js 22、curl 以及支持 zstd 和 tar 输入的 squashfs-tools。首次构建需联网并预留数 GB 临时空间。Windows 可使用安装好 squashfs-tools 的 WSL 发行版，通过 GUEST_WSL_DISTRO 指定，默认为 Ubuntu-22.04。

    python -m pip install -r build/requirements.txt
    python build/site.py
    python tests/verify.py
    python preview.py --open

构建器优先复用本地 source/missing-lab 副本，干净仓库会自动从 Alpine 等上游获取组件。构建输出在 docs，大小记录在 .work/sizes.json。上游的固定文件变动时校验会拒绝未知版本，需检查兼容性再更新 build/fetch.py。当前系统镜像的来源和软件声明可在「资料」页查看。

Windows 浏览器回归测试使用独立的无头 Edge 配置，需要 Python 的 websocket-client 包。

    python tests/check.py
    python tests/clipboard.py
    python tests/retry.py
    python tests/full.py --chapters-only --all-tasks
    python tests/full.py --save --all-tasks --tools
    python tests/language.py
    python tests/reader.py
    python tests/workspace.py

## 转载与许可

讲义转载自 [The Missing Semester of Your CS Education 2026](https://missing.csail.mit.edu/2026/)，原作者为 Anish Athalye、Jon Gjengset 和 Jose Javier Gonzalez Ortiz。中文内容来自 [Missing Semester 中文社区](https://missing-semester-cn.github.io/2026/)，具体作者与来源见各章署名。本版重新分节，补充交互练习和提示。课程资料与改编沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。

第三方软件和插图各自保留原有许可。JSLinux 前端声明、xterm.js 与 VS Code 的许可文本位于 build/licenses。JSLinux 前端声明仅对应 jslinux.js。发布者应另行确认所用模拟器二进制、系统包及其他第三方材料的再发布条件。
