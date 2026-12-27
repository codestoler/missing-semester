window.COURSE_ENVIRONMENT = {
  "course-shell": {
    guide: "01-shell 提供 6 条事件记录。读取表头，选出 WARN 行，再按任务名计数。export 应有 2 条，index 应有 1 条。",
    examples: [
      {title: "查看事件表", command: "cd /home/student/course/01-shell && cat events.tsv"},
      {title: "分组计数", command: "cd /home/student/course/01-shell && awk '$2 == \"WARN\" {print $3}' events.tsv | sort | uniq -c"}
    ],
    external: ["下载在线数据需要网络；可用本课的 events.tsv 完成相同的过滤、管道和重定向练习。"]
  },
  "command-line-environment": {
    guide: "02-cli 的脚本会输出收到的每个参数和环境变量。给两个单词加引号，把它们作为一个参数传入，再去掉引号对照。零个参数时脚本返回失败。",
    examples: [
      {title: "观察引号与临时变量", command: "cd /home/student/course/02-cli && LAB_LANG=zh sh args.sh 'two words' third"},
      {title: "检查退出状态", command: "cd /home/student/course/02-cli && sh args.sh; echo $?"},
      {title: "通过 SSH 登录本机的练习账户", command: "ssh -o BatchMode=yes server hostname"},
      {title: "保留和恢复终端会话", command: "tmux new-session -A -s study"}
    ],
    external: ["server 指向客机自身，可离线练习 SSH、密钥登录与文件传输。连接另一台真实计算机时需要对应主机和账户；在线包索引需要网络。"]
  },
  "development-environment": {
    guide: "03-editor 有一份带嵌套列表和带连字符文件名的阅读计划。先复制为工作文件，再练习移动、修改与撤销；用 diff 核对最终修改的范围。",
    examples: [
      {title: "将练习文本复制到临时目录", command: "cp /home/student/course/03-editor/notes.md /tmp/notes-practice.md"},
      {title: "用终端编辑器打开副本", command: "vi /tmp/notes-practice.md"},
      {title: "对照修改", command: "diff -u /home/student/course/03-editor/notes.md /tmp/notes-practice.md"}
    ],
    external: ["本机虚拟环境含 Vim、vim-lsp 和 Python 语言服务器，可练习跳转、诊断、悬停与跨文件重命名。图形 IDE 的专属操作在对应编辑器中完成，AI 补全需要已配置的模型。"]
  },
  "debugging-profiling": {
    guide: "04-debug 的 merge.py 有意保留排序错误。用 Python 调试器观察两个游标，再编译同目录的 merge.c，在 GDB 中比较两种实现。hotspot.py 比较两种计数算法的耗时，最后核对结果是否相同。",
    examples: [
      {title: "运行失败用例", command: "cd /home/student/course/04-debug && python3 merge.py"},
      {title: "单步观察归并函数", command: "cd /home/student/course/04-debug && python3 -m pdb merge.py"},
      {title: "按累计耗时排序", command: "cd /home/student/course/04-debug && python3 -m cProfile -s cumulative hotspot.py | head -25"},
      {title: "编译并检查归并的第一轮", command: "cd /home/student/course/04-debug && gcc -static -no-pie -g -O0 merge.c -o /tmp/merge && gdb -batch -ex 'set startup-with-shell off' -ex 'set disable-randomization off' -ex 'break merge.c:10' -ex run -ex 'print i' -ex 'print j' /tmp/merge"},
      {title: "追踪程序的文件访问", command: "cd /home/student/course/04-debug && strace -e trace=file cat merge.py > /dev/null"}
    ],
    external: ["rr 回放、硬件性能计数器、多核亲和性和内核探针依赖 CPU、内核配置与相应权限。硬件相关结果应在自己的 Linux 主机核对。浏览器 Network 面板可在本机浏览器中打开。"]
  },
  "version-control": {
    guide: "05-git 的脚本会新建 reading-log 小仓库及两条分支。先读提交图，观察两个分支对同一行的修改，再合并 detailed，编辑冲突文件并提交。脚本保留已有仓库。",
    examples: [
      {title: "生成练习仓库", command: "cd /home/student/course/05-git && sh init.sh"},
      {title: "比较分支内容", command: "cd /home/student/course/05-git/reading-log && git diff main detailed"},
      {title: "开始冲突练习", command: "cd /home/student/course/05-git/reading-log && git merge detailed"}
    ],
    external: ["查询课程仓库的真实提交、开在线 PR 或浏览他人评审需联网访问代码托管平台；推送和发起 PR 还需要账户及相应权限。"]
  },
  "shipping-code": {
    guide: "06-ship 含两个源码包、两个通用 wheel 和由 uv 生成的锁文件。将带依赖的命令安装到新环境，观察依赖如何从本地 wheelhouse 解析。另有可离线导入的 Linux/386 极小镜像、双容器共享卷练习，以及真正与 Redis 通信的 Python 计数服务。",
    examples: [
      {title: "打包命令行应用", command: "cd /home/student/course/06-ship && python3 -m zipapp app -o /tmp/reading-label.pyz"},
      {title: "验证可移植产物", command: "cd /tmp && BOOK_PREFIX=LAB python3 reading-label.pyz Notes"},
      {title: "离线安装应用与依赖，验证 LAB: Notes", command: "cd /home/student/course/06-ship && sh install-wheels.sh"},
      {title: "从两份源码重建 wheel", command: "cd /home/student/course/06-ship && sh build-wheels.sh"},
      {title: "用 uv 验证锁文件并运行入口", command: "cd /home/student/course/06-ship/locked && uv sync --locked --offline --no-python-downloads && uv run --locked --offline reading-label Notes"},
      {title: "查看微型镜像内容和双服务编排", command: "cd /home/student/course/06-ship/containers && tar -tvf rootfs.tar && cat compose.yaml"},
      {title: "挂载扩展工具盘后启动 Docker Engine", command: "lab-docker"},
      {title: "导入离线镜像并启动双服务", command: "cat /home/student/course/06-ship/containers/README.txt"},
      {title: "在两个终端启动 Redis 与 Python 服务", command: "cat /home/student/course/06-ship/redis-demo/README.txt"}
    ],
    external: ["启动前选择配套工具盘可运行 Go、Rust/Cargo、Docker Engine 和本地 Compose 练习。containers 目录内含可离线导入的镜像。redis-demo 提供可离线运行的原生 Python 和 Redis 版本，使用其容器版本需另备对应基础镜像。","上传测试包或镜像、发布到托管平台、管理公共域名需要对应的平台、网络与账户。"]
  },
  "agentic-coding": {
    guide: "07-agent 提供导出规格和 3 个验收测试，初次运行会失败两项。mcp 子目录是一对只用 Python 标准库的客户端与工具服务器。运行客户端，依次观察版本协商、工具列表和对 CSV 记录数的实际调用。",
    examples: [
      {title: "阅读验收标准", command: "cat /home/student/course/07-agent/SPEC.md"},
      {title: "执行验收测试", command: "cd /home/student/course/07-agent && python3 -m unittest -v"},
      {title: "运行本地 MCP 客户端与服务器", command: "python3 /home/student/course/07-agent/mcp/client.py"}
    ],
    external: ["真实模型推理、AI 补全和多智能体协作需要可用的模型或 AI 服务。连接自己的 MCP 客户端时，工具启动命令为 python3，参数为本机 server.py 的绝对路径。"]
  },
  "beyond-code": {
    guide: "08-collab 有一份尚待整理的故障记录。与相邻目录的可运行实现交叉核对，为顺序变化和重复记录丢失各设计一条最小输入，再写出维护者能复现的报告。",
    examples: [
      {title: "阅读报告草稿", command: "cat /home/student/course/08-collab/report.txt"},
      {title: "复现重复项丢失", command: "cd /home/student/course/07-agent && python3 -c \"from exporter import export_titles; print(export_titles(['A','A']))\""}
    ],
    external: ["比较真实项目的公开 README、issue、PR 评审和社区问答需要联网；本地报告草稿和第 5 讲仓库可以用来练习技术写作。"]
  },
  "code-quality": {
    guide: "09-quality 的空姓名用例会失败。ci.sh 会执行 Ruff 静态分析、格式检查、测试和分支覆盖率统计，生成 htmlcov/index.html。修复用例后验证检查通过，再设置本地 Git 钩子，观察同一问题在哪一步被发现。",
    examples: [
      {title: "运行本地质量检查", command: "cd /home/student/course/09-quality && sh check.sh"},
      {title: "执行 CI 流程并生成覆盖率报告", command: "cd /home/student/course/09-quality && sh ci.sh"},
      {title: "设置离线 pre-commit 钩子", command: "cd /home/student/course/09-quality && git init && git add . && pre-commit install && pre-commit run --all-files"},
      {title: "预览列表符号替换", command: "sed 's/^\\([[:blank:]]*\\)-\\([[:blank:]]\\)/\\1*\\2/' /home/student/course/03-editor/notes.md"}
    ],
    external: ["在远程仓库运行随附的 GitHub Actions 配置时，以 09-quality 为仓库根目录。在线 CI、状态徽章和自动部署需要托管服务及对应权限；本地钩子使用系统工具，无需克隆插件。"]
  }
};
