window.MIDDLE = [
  {
    slug: "debugging-profiling", title: "调试与性能分析", en: "Debugging and Profiling",
    url: "https://missing.csail.mit.edu/2026/debugging-profiling/",
    video: "https://www.youtube.com/watch?v=8VYT9TcUmKs",
    description: "跟踪程序第一次偏离预期的位置，并用测量找出值得优化的代码。",
    sections: [
      {title: "用日志缩小搜索范围", body: "假设一批订单只有一笔算错了折扣。先在读取订单、计算、写回三个位置记录订单号和金额。找到第一个值异常的边界后，再细看该函数。长期保留的诊断信息可写成结构化日志，用级别控制详细程度，用请求编号把同一次操作串起来。", example: '{"level":"debug","order":17,"step":"discount","amount":80}'},
      {title: "在断点处检验假设", body: "在合并两个有序数组时，每轮应取走较小的首元素。让调试器停在选择元素的那一行，观察左右游标和结果末尾。next 跳过函数内部，step 进入调用，bt 展示到达此处的调用链。保留调试符号能把地址对应回源文件。", example: "gdb ./sorter\nbreak merge\nrun\nprint left[i]\nnext"},
      {title: "回放一次偶发错误", body: "若记录编号在处理完后才发现有误，可以用 rr 记录一次确实出错的执行。在回放里停到错误现场，给编号设置观察点，再反向继续，调试器会找到上一次改变它的位置。记录会影响调度，偶发错误可能要多次运行才能捕捉。", example: "rr record ./ledger\nrr replay"},
      {title: "沿系统调用和网络请求追踪", body: "配置明明存在，程序却报告找不到。观察 strace 的文件调用参数和返回值，可查清工作目录、实际文件名与错误码。需要累计内核事件或统计延迟时，可以用 bpftrace 按进程筛选并聚合。网页请求先看开发者工具的 Network 面板；排查连接与重传时可分析自己的抓包记录。", example: "strace -e trace=file ./ledger"},
      {title: "解释内存诊断报告", body: "AddressSanitizer 能在测试期间标出非法访问，报告常给出分配、释放和访问三个调用栈。按对象的生存期读这三个位置，再修正所有权。数据竞争、未初始化读取和未定义行为分别可用 TSan、MSan、UBSan 检查。已有二进制也可放进 Valgrind 的 Memcheck 运行。"},
      {title: "验证 AI 给出的诊断", body: "把最短失败用例、错误信息与实际调用栈交给助手，请它提出两个可区分的原因，并分别给出预期的观测结果。用断点或日志验证其中一个预测，保存失败用例作为回归测试。"},
      {title: "先确定时间花在哪里", body: "time 报告的 real 是经过的时间，user 与 sys 分别累计用户态和内核态 CPU 时间。墙钟时间很长而 CPU 时间很短，值得先检查等待。htop 看进程与核占用，iotop 看磁盘活动，free 看内存，ss 或 lsof 可查监听端口及持有者。", example: "time ./build-index\nss -ltnp", note: "给进程限定两个可用 CPU 后，即使启动三个计算线程，同一时刻也最多在这两个 CPU 上执行。"},
      {title: "从样本读出热点", body: "perf stat 提供周期、指令和缺页等计数，perf record 周期性采集调用栈。火焰图纵向是调用关系，框的宽度反映栈出现在样本中的频率。若要精确统计调用次数，可以用 Callgrind 追踪。分析内存峰值时，可用 Massif 查看堆占用随时间的变化。", example: "perf record -g ./build-index\nperf report"},
      {title: "让性能结论可以复查", body: "两种检索实现必须在同一目录处理同一批文件，先核对结果一致，再设定预热次数并重复计时。比较均值与波动。把分阶段延迟写成带时间戳的表格，画成折线并按任务类型分组，才能看清一次长尾来自哪个步骤。", example: "hyperfine --warmup 2 './lookup-a words.txt' './lookup-b words.txt'"}
    ],
    quiz: [
      {q:"合并时，左侧剩余 [3, 7]，右侧剩余 [2, 8]。程序输出 8。最该先检查哪里？",choices:["排序结束时的打印格式","选择右侧元素时使用的下标","日志文件的大小"],answer:1,hints:["正确的下一项应是两个首元素中的较小值。","比较参与判断与实际追加的两个下标。"],explanation:"这一轮应取右侧游标指向的 2。观察作比较的值和被追加的值，可定位到第一个错误操作。"},
      {q:"某个编号在执行结束时已经错误。已录到出错过程，如何定位改变它的那次写入？",choices:["在回放中设观察点并反向继续","增加所有请求的超时时间","只在程序入口打印编号"],answer:0,hints:["你已知道哪个值错了，但还不知道写入位置。","观察点按值变化暂停，回放允许往回走。"],explanation:"在错误现场观察该编号并反向继续，可回到最近一次更改它的指令。"},
      {q:"一次运行 real 为 9 秒，user 加 sys 为 0.3 秒。哪项后续检查更合适？",choices:["马上重写算术循环","将 9 秒全部记为 CPU 开销","检查文件、网络或锁等待"],answer:2,hints:["墙钟在程序等待时仍会走。","CPU 时间只在进程获得 CPU 时累计。"],explanation:"两者的差距提示大量时间消耗在未执行计算的阶段。系统调用耗时和资源监控可以进一步区分原因。"},
      {q:"火焰图上的宽框位于 parse 下方，如何解读？",choices:["它一定是最后执行的函数","采样时常见该调用路径","它必然泄漏最多内存"],answer:1,hints:["先区分横向宽度和纵向层级。","CPU 采样记录的是调用栈。"],explanation:"宽框表示该栈前缀占据较多样本。还要看更深的框，区分自身计算和子调用的成本。"}
    ]
  },
  {
    slug:"version-control",title:"版本控制与 Git",en:"Version Control and Git",
    url:"https://missing.csail.mit.edu/2026/version-control/",video:"https://www.youtube.com/watch?v=9K8lB61dl3Y",
    description:"理解快照、引用和暂存区，练习拆分提交、合并分支与追溯改动。",
    sections:[
      {title:"用对象描述一份快照",body:"设项目只有 notes/day.txt。文件内容保存为 blob，notes 目录的 tree 记录文件名和 blob 标识，上层 tree 再引用 notes。commit 包含根 tree、父提交和说明等信息。对象用内容计算标识，相同的文件内容可被不同快照共用。",example:"git cat-file -p HEAD\ngit ls-tree HEAD"},
      {title:"阅读历史图与引用",body:"沿父链接倒推能看到每份快照的来历。普通提交常有一个父提交，合并提交可有两个。分支名指向一个提交，通常 HEAD 指向当前分支。在该分支提交时分支名随之移动。检出某个具体提交时，HEAD 也可以直接指向它。",example:"git log --graph --oneline --decorate --all"},
      {title:"组织下一次提交",body:"工作区保存正在编辑的文件，暂存区保存准备提交的版本。git add 后再改一行，下一次 commit 仍记录先前暂存的内容。用 diff 查看尚未暂存的编辑，用 diff --staged 审核即将提交的改动；add -p 还能按片段拆分同一文件的修改。",example:"git status\ngit add -p\ngit diff --staged"},
      {title:"合并两条开发线",body:"两个分支独立更改同一段文字时，Git 会留下冲突标记。读共同祖先与两边的意图，编辑出最终版本，删除标记，暂存后完成合并。rebase 会在新起点重新产生一串提交，改写后的提交有新的标识。",example:"git switch main\ngit merge glossary"},
      {title:"在远端协作",body:"clone 建立本地副本，fetch 更新本地保存的远端跟踪引用，随后可先比较再合并。pull 把获取和整合放在一起，整合方式取决于配置或选项。push 请求更新远端分支。为他人的项目贡献修订时，通常从自己的分支发起 pull request 并说明变更原因。",example:"git fetch origin\ngit log HEAD..origin/main --oneline"},
      {title:"撤回与暂存现场",body:"误暂存文件时可 restore --staged 保留工作区编辑；amend 能重新生成最近一次提交。已经共享的改动可用 revert 增加逆向提交。stash 可临时收起已跟踪文件的编辑，处理插队任务后再恢复。删除工作区文件不会让旧快照中的副本消失。",example:"git stash push -m '图例写到一半'\ngit stash list\ngit stash pop"},
      {title:"追溯一次变化",body:"想知道 README 最近改了什么，先按文件过滤历史。追问某行的背景，用 blame 找到最后修改它的提交，再用 show 阅读整份差异和说明。若上百次修改间悄悄出现回归，可用 bisect 配合稳定的通过或失败判断逐步缩小范围。",example:"git log -1 -- README.md\ngit blame README.md\ngit show HEAD"},
      {title:"配置自己的工作流",body:"把常用的历史视图存成 Git 别名。项目共享的构建缓存规则写入 .gitignore，个人编辑器缓存可放入全局排除文件。worktree 允许在另一个目录并行检出分支；浅克隆适合只需近期快照的场景。终端提示符与编辑器的差异视图也可直接读取仓库状态。",example:'git config alias.graph "log --graph --oneline --decorate --all"\ngit graph'}
    ],
    quiz:[
      {q:"把 v1 暂存后立刻把工作区改成 v2，直接执行 git commit。提交里是哪一版？",choices:["v2","v1","两个版本都会成为父提交"],answer:1,hints:["提交记录的是哪一个区域？","最近一次 git add 时，文件内容是 v1。"],explanation:"提交从暂存区生成快照，之后的编辑仍留在工作区，可用 git diff 查看。"},
      {q:"想了解配置文件中某行为何改变，哪一组操作最有针对性？",choices:["stash 后立即 pop","只看目录更新时间","blame 找提交，再用 show 读说明与差异"],answer:2,hints:["先找到最近改动这行的人和提交。","提交说明与相邻改动往往能提供原因。"],explanation:"blame 把行关联到提交；show 提供变更的上下文。"},
      {q:"两条分支把同一句说明改成不同文字，合并出现标记。接下来应该怎么做？",choices:["理解双方意图并编辑、暂存、完成合并","把标记原样当作最终说明","删除所有分支"],answer:0,hints:["标记分隔的是待取舍的文本。","需要告诉 Git 哪份内容是合并结果。"],explanation:"确认最终文字后清除标记，暂存已解决的文件，完成合并。历史图仍可展示两条开发线。"},
      {q:"某文件曾在旧提交里出现。今天删除文件并提交后，检出那个旧提交会看到什么？",choices:["文件会变成空白","旧快照里仍有原来的文件","所有历史都会同时删除该文件"],answer:1,hints:["沿分支向前提交时，旧对象会被改写吗？","考虑两个提交引用的根 tree。"],explanation:"新提交记录删除后的目录，旧提交继续引用当时的目录。清理全部历史是另外一项需要协调的操作。"}
    ]
  },
  {
    slug:"shipping-code",title:"打包与发布",en:"Packaging and Shipping Code",
    url:"https://missing.csail.mit.edu/2026/shipping-code/",video:"https://www.youtube.com/watch?v=KBMiB-8P4Ns",
    description:"从一段可运行的代码出发，构建能在另一台机器上安装与部署的产物。",
    sections:[
      {title:"分清依赖与环境",body:"安装工具会根据项目约束递归选择直接、间接依赖的兼容版本。若两个项目对同一库的要求互斥，给它们各自创建虚拟环境。激活虚拟环境会调整 PATH，使 shell 优先找到该环境的解释器；把依赖装进与运行程序相同的解释器环境。",example:"python -m venv .venv\nsource .venv/bin/activate\npython -m pip --version"},
      {title:"从源码生成安装包",body:"在项目目录里 import 成功，也可能只是当前目录碰巧在搜索路径里。把包名、版本、依赖、命令入口和构建后端写进 pyproject.toml，构建 wheel 与源码分发包。将 wheel 安装到一个新环境，切换目录后运行入口，这是检验产物是否完整的好办法。",example:"uv build\nls dist"},
      {title:"为发布选择版本",body:"给公开接口列一个承诺清单，包含参数、返回值和可观察行为。采用语义化版本的稳定项目，兼容性修复递增补丁号，向后兼容的新能力递增次版本，破坏既有约定时递增主版本。用 Git 标签标记对应快照，在发布说明中写清迁移步骤。"},
      {title:"重建同一环境",body:"清单描述允许哪些版本，锁文件记录解析后的完整选择。把锁文件随应用提交，在干净机器上按锁安装，核对解释器和系统库。可重复构建还要控制工具链、输入、时间戳等因素；能重新安装相同依赖只是其中一步。",example:"uv lock\nuv sync --locked"},
      {title:"比较虚拟机与容器",body:"虚拟机有自己的内核，容器与宿主共享内核，把进程和文件视图隔离开。镜像保存运行所需文件，容器是镜像的运行实例。在 Dockerfile 中先复制依赖清单并安装，再复制经常改动的源码，便于复用缓存。使用多阶段构建可把编译工具留在构建阶段。"},
      {title:"让运行配置独立于构建",body:"让同一安装包在开发机读本地数据库，在部署环境读运行时指定的连接地址。环境变量适合少量值，配置文件适合层次化参数。给可选值合理默认值，启动时检查必填字段，把凭据留在部署环境管理。",example:'import os\nport = int(os.environ.get("PORT", "8080"))'},
      {title:"启动协作的服务",body:"给应用和缓存分别声明 Compose 服务，应用通过服务名访问缓存。容器内的 localhost 指向容器自身。为持久数据挂载卷，安排服务就绪检查与连接重试。单机服务可交给 systemd 启动管理，需要跨节点调度时再考虑 Kubernetes。",example:"docker compose config\ndocker compose up -d\ndocker compose ps"},
      {title:"选择分发渠道",body:"库可放入语言包索引，预编译工具可随带标签的 release 发布，镜像可推送到容器注册表。为目标系统选匹配的架构与 ABI。先在测试索引完成上传、全新安装和验证；校验和验证内容完整性，签名还可验证来源。静态站点可由 Pages 托管，域名通过 DNS 指向服务。"}
    ],
    quiz:[
      {q:"激活虚拟环境后，敲 python 为什么会运行项目的解释器？",choices:["shell 重写了全部源码","虚拟环境的可执行目录排到了 PATH 前面","系统 Python 被覆盖"],answer:1,hints:["比较激活前后的 PATH。","shell 会按目录顺序查找可执行文件。"],explanation:"激活脚本修改当前 shell 的环境，解释器查找优先命中虚拟环境。"},
      {q:"应用清单允许 widget>=2,<3。希望下次部署选到这次测试过的整组依赖，应保留什么？",choices:["只保留 README","只保留安装时间","依赖锁文件以及对应的运行环境信息"],answer:2,hints:["同一范围下个月可能包含新版本。","间接依赖的最终选择也需要记录。"],explanation:"锁文件记录解析出的版本集合。再固定运行时与构建环境，可以减少跨机器差异。"},
      {q:"Compose 中应用与 cache 是两个服务。应用应通过哪个地址使用缓存？",choices:["cache 服务名加缓存监听端口","应用容器内的 localhost","开发者的个人主机名"],answer:0,hints:["两个容器各有自己的网络视图。","同一 Compose 网络提供服务名解析。"],explanation:"应用可按服务名定位缓存。localhost 指向发出请求的应用容器本身。"},
      {q:"某个 wheel 标有 CPython 3.12 和 macOS ARM64。给 Linux x86_64 用户应准备什么？",choices:["修改文件扩展名后继续安装","匹配其平台的构建，或带构建说明的源码包","只发布自己的虚拟环境目录"],answer:1,hints:["原生扩展与 CPU、系统及 Python ABI 相关。","包管理器根据兼容标记选择产物。"],explanation:"已有二进制面向特定平台，换名不会转换其中的机器代码。应提供匹配产物或支持在目标机器上构建。"}
    ]
  }
];
