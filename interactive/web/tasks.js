window.LABS = [
  [
    {
      "title": "查看当前工作目录",
      "task": "在终端中显示当前工作目录的绝对路径。",
      "hints": [
        "先找到能打印工作目录的命令。输入 help 可以查看命令清单。",
        "输入 pwd，然后按 Enter。"
      ]
    },
    {
      "title": "写下第一份笔记",
      "task": "在本题目录中创建 notes 目录，把 hello shell 写入其中的 first.txt。",
      "hints": [
        "先用 mkdir 创建目录，再用 > 把 echo 的输出写入文件。",
        "逐行执行：\nmkdir -p notes\necho 'hello shell' > notes/first.txt"
      ]
    }
  ],
  [
    {
      "title": "保存环境变量",
      "task": "设置并导出名为 EDITOR 的环境变量，值为 vim。",
      "hints": [
        "export 可以让变量随环境传给子进程。",
        "输入 export EDITOR=vim，再用 echo $EDITOR 检查。"
      ]
    },
    {
      "title": "从管道生成清单",
      "task": "tools.txt 里有重复项。将工具名称去重并按字母顺序写入 unique.txt，每个名称占一行。",
      "hints": [
        "先排序，让重复的行相邻，再去重并重定向。",
        "输入 sort tools.txt | uniq > unique.txt"
      ]
    },
    {
      "title": "使用 SSH 执行远程命令",
      "task": "通过 OpenSSH 登录练习别名 server，将远端 hostname 的输出保存在本题目录的 remote.txt。",
      "hints": [
        "server 指向虚拟 Linux 内的 SSH 服务，已配置 student 的公钥登录。",
        "在本地 Bash 中运行 ssh server hostname > remote.txt，然后 cat remote.txt。"
      ]
    },
    {
      "title": "分离并恢复 tmux 会话",
      "task": "创建名为 workshop 的 tmux 会话。将窗口分为两个 pane，分离后重新连接，再分离回到 Bash。保留会话以便检查。",
      "hints": [
        "tmux new -s workshop 打开会话；按 Ctrl+B，松开后按 % 左右分屏。再按 Ctrl+B，松开后按 d 分离。",
        "用 tmux attach -t workshop 重新接入；分离后执行 tmux list-panes -t workshop 检查。"
      ]
    }
  ],
  [
    {
      "title": "用 Vim 修改一行",
      "task": "用 Vim 打开 title.txt，将 Draft 改成 Ready，保存并退出。可使用普通模式的移动、修改命令或冒号命令。",
      "hints": [
        "用 vim title.txt 打开文件，然后在冒号命令中进行替换。",
        "逐行输入：\nvim title.txt\n:s/Draft/Ready/\n:wq"
      ]
    },
    {
      "title": "定位待办事项",
      "task": "在 main.py 中搜索 TODO，将匹配的行连同行号写入 todo.txt。",
      "hints": [
        "grep 的 -n 选项会输出匹配行的行号。",
        "输入 grep -n TODO main.py > todo.txt"
      ]
    }
  ],
  [
    {
      "title": "筛出故障日志",
      "task": "从 app.log 中提取所有包含 ERROR 的行，保持原顺序，保存到 errors.log。",
      "hints": [
        "用 grep 只保留与关键字匹配的行，再重定向输出。",
        "输入 grep ERROR app.log > errors.log"
      ]
    },
    {
      "title": "找出性能热点",
      "task": "profile.txt 每行记录采样次数和函数名。把采样次数最高的一行写入 hotspot.txt。",
      "hints": [
        "使用数值倒序排序，再取第一行。",
        "输入 sort -nr profile.txt | head -n 1 > hotspot.txt"
      ]
    }
  ],
  [
    {
      "title": "选择提交内容",
      "task": "这是一个已初始化的练习仓库。只把 README.md 放进暂存区，让 scratch.txt 留在工作区。",
      "hints": [
        "用 git status 查看状态，用 git add 指定文件。",
        "输入 git add README.md"
      ]
    },
    {
      "title": "提交一个快照",
      "task": "将 guide.txt 加入暂存区，然后创建一次带有说明的提交。",
      "hints": [
        "git add 选择内容，git commit -m 为快照写一条说明。",
        "逐行执行：\ngit add guide.txt\ngit commit -m 'Add guide'"
      ]
    }
  ],
  [
    {
      "title": "构建发布产物",
      "task": "读取 Makefile，找到 package 目标。执行它，将 guide.txt 构建成 dist/guide.txt。",
      "hints": [
        "用 cat Makefile 读取目标及其操作，用 make 加上目标名运行。",
        "输入 make package，再用 ls dist 查看产物。"
      ]
    },
    {
      "title": "核对版本清单",
      "task": "依赖清单中 course-tools 已经锁定版本。把它的完整条目单独保存到 release.txt。",
      "hints": [
        "读取 requirements.lock，找到同时包含包名与固定版本的行。",
        "输入 grep course-tools requirements.lock > release.txt"
      ]
    }
  ],
  [
    {
      "title": "读取项目约定",
      "task": "开始委托修改前，请在终端显示 AGENTS.md 的内容，确认测试方式和修改范围。",
      "hints": [
        "ls 可以查看项目根目录，cat 可以读取小文本文件。",
        "输入 cat AGENTS.md"
      ]
    },
    {
      "title": "验证交付结果",
      "task": "任务要求 answer.txt 的内容为 42。修正草稿，然后运行 make check，取得通过的验收结果。",
      "hints": [
        "用 cat 查看预期值和草稿，修改后实际运行检查。",
        "逐行执行：\necho 42 > answer.txt\nmake check"
      ]
    }
  ],
  [
    {
      "title": "找到贡献规范",
      "task": "准备第一次提交前，显示 CONTRIBUTING.md，阅读项目对贡献者的要求。",
      "hints": [
        "先查看项目有哪些文件，找到贡献指南。",
        "输入 cat CONTRIBUTING.md"
      ]
    },
    {
      "title": "准备问题报告",
      "task": "把 environment.txt 中的环境信息和 repro.txt 中的复现步骤按此顺序写入 report.txt。",
      "hints": [
        "cat 可以按顺序读取多个文件，> 可以把合并后的内容保存起来。",
        "输入 cat environment.txt repro.txt > report.txt"
      ]
    }
  ],
  [
    {
      "title": "分析持续集成结果",
      "task": "只保留 ci.log 中以 FAIL 开头的行，将它们写入 failures.txt。",
      "hints": [
        "用正则表达式的 ^ 锚定行首。",
        "输入 grep '^FAIL' ci.log > failures.txt"
      ]
    },
    {
      "title": "修复快照测试",
      "task": "expected.txt 是约定的输出快照。检查 actual.txt，修正单词拼写后运行 make test。",
      "hints": [
        "先运行 make test 查看差异，再使用 vim 或重定向修正 actual.txt。",
        "逐行执行：\necho 'All checks passed' > actual.txt\nmake test"
      ]
    }
  ]
];
