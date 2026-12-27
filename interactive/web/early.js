window.EARLY = [
  {
    slug: 'course-shell',
    title: 'Shell 入门',
    en: 'Course Overview + Introduction to the Shell',
    description: '从一条命令开始，学会在目录里移动，把几个小程序接成一条能重复使用的流水线。',
    url: 'https://missing.csail.mit.edu/2026/course-shell/',
    video: 'https://www.youtube.com/watch?v=MSgoeuMqUmU',
    sections: [
      {
        title: '读懂第一条命令',
        body: '终端负责显示文字、接收按键，Shell 负责解释命令。输入 echo hello 后，Shell 把 hello 作为参数交给 echo。提示符再次出现，表示可以输入下一条命令。在自己的电脑上跟课可用 Bash 或 Zsh，Windows 可以通过 WSL 打开 Unix 环境。',
        example: 'echo "hello, semester"'
      },
      {
        title: '找到目录与程序',
        body: '用 pwd 确认当前位置，ls 查看目录，cd 切换目录。以 / 开头的路径从根目录算起，.. 表示上一级，~ 代表主目录。Shell 会处理引号和通配符，再交付参数。输入程序名时，它还会查找内建命令和 PATH 中的可执行文件。',
        example: 'pwd\nls -l\ncommand -v ls',
        note: '忘记一个选项时，可用 man 查看手册，或查看命令的 --help。按 Tab 可以补全路径。'
      },
      {
        title: '让文本在命令之间流动',
        body: '假设一份报名表每行写一个城市。sort 先把同名城市排在一起，uniq -c 再统计每组有多少行。竖线把上一步的标准输出送入下一步的标准输入。用 head 或 tail 取一部分结果，用 grep 按模式筛选行。',
        example: 'sort cities.txt | uniq -c | sort -nr | head -n 3',
        note: '想边查看边保存，可以在管道中加入 tee。> 会覆盖输出文件，>> 会追加，2> 单独接收错误信息。'
      },
      {
        title: '按文件、文本或字段查询',
        body: '找文件用 find，改写文本可用 sed，按列计算可用 awk。让 find 自己解释文件名模式时，给模式加引号。对结构化数据选择对应工具，例如用 jq 读取 JSON 字段。先单独运行每一段，检查中间结果，再组合成管道。',
        example: "find . -type f -name '*.csv'\nawk -F, '$2 > 80 {print $1}' scores.csv",
        note: '把文件名转为后续命令的参数时，find -print0 配合 xargs -0 能保留文件名中的空格和换行。'
      },
      {
        title: '用脚本封装重复操作',
        body: '脚本首行指定解释器。$1 取第一个参数，"$@" 保留所有参数的边界。命令以退出状态报告成败，0 表示成功，if 与 while 可以直接检查它。for 遍历一组值，$(...) 将另一条命令的输出放入当前位置。',
        example: '#!/usr/bin/env bash\nif test -f "$1"; then\n  wc -l < "$1"\nelse\n  echo "文件不存在" >&2\n  exit 1\nfi',
        note: '保存为 count.sh，可用 bash count.sh notes.txt 运行。使用 ./count.sh 前先赋予执行权限。set -u 检查未赋值变量，pipefail 让管道内的失败可见，set -x 能跟踪执行过程。'
      }
    ],
    quiz: [
      {
        q: '目前在 /home/lin/course/notes，执行 cd ../.. 后，pwd 会输出什么？',
        choices: ['/home', '/home/lin', '/home/lin/course'],
        answer: 1,
        explanation: '从 notes 先退到 course，再退到 lin，两次 .. 各移动一级。',
        hints: ['从路径最右端开始读。', '第一次 .. 后的位置是 /home/lin/course。']
      },
      {
        q: '文件的三行依次是 red、blue、red。要让 red 得到计数 2，应选哪条命令？',
        choices: ['uniq -c colors.txt', 'head -n 2 colors.txt', 'sort colors.txt | uniq -c'],
        answer: 2,
        explanation: 'uniq 只会合并相邻的相同行。sort 把两个 red 放在一起，uniq -c 才能输出 2 red。',
        hints: ['先考虑两个 red 是否相邻。', '需要一个把相同行放到一起的步骤。']
      },
      {
        q: '希望结果写入 result.txt，并让诊断信息仍然出现在终端，应如何运行程序？',
        choices: ['./report > result.txt', './report 2> result.txt', './report > result.txt 2>&1'],
        answer: 0,
        explanation: '没有描述符的 > 重定向标准输出。诊断通常写到标准错误，仍会显示在终端。',
        hints: ['结果和诊断通常走不同的输出流。', '1 是标准输出，2 是标准错误。']
      }
    ]
  },
  {
    slug: 'command-line-environment',
    title: '命令行环境',
    en: 'Command-line Environment',
    description: '掌握参数、进程和会话的约定，让命令在本机和远程工作环境中配合运行。',
    url: 'https://missing.csail.mit.edu/2026/command-line-environment/',
    video: 'https://www.youtube.com/watch?v=ccBGsPedE9Q',
    sections: [
      {
        title: '程序收到哪些参数',
        body: '脚本用 $0 访问自身名称，$# 查看参数数量，用 "$@" 逐个传递参数。许多命令把 - 开头的参数解释成选项，-- 可以结束选项解析。星号匹配任意长度的文件名片段，问号匹配一个字符，花括号展开能生成多个候选名称。',
        example: "printf '<%s>\\n' report-{jan,feb}.txt\nls -- -draft.txt",
        note: '单引号保留字面值，双引号内仍会展开变量。在传入带空格的路径时，给变量加双引号。'
      },
      {
        title: '数据、环境与退出状态',
        body: '程序从标准输入读取数据，向标准输出写结果，向标准错误写诊断。fzf 可以从输入的多行中交互选一行。环境变量随进程传给子进程，export 可导出 Shell 变量。程序完成后，$? 保存刚才的退出状态，&& 和 || 按状态选择下一步。',
        example: 'export EDITOR=vim\ngrep -q TODO notes.txt && echo "有待办事项"',
        note: '命令替换 $(...) 得到输出文本。进程替换 <(...) 给需要文件名的程序提供一个可以读取的路径，例如 diff <(sort a.txt) <(sort b.txt)。'
      },
      {
        title: '管理前台和后台任务',
        body: '长任务占用提示符时，Ctrl+Z 可暂停前台任务，用 jobs 查看编号，bg 在后台继续，fg 带回前台。命令结尾加 & 可直接放到后台。Ctrl+C 请求中断，SIGTERM 请求进程终止；脚本可以用 trap 在退出时清理临时资源。',
        example: 'sleep 60 &\njobs\nfg %1',
        note: '如果下一次运行才会出现偶发失败，可以用 while 依退出状态重复测试，把输出和错误保存下来，并记录失败轮次。'
      },
      {
        title: '连接自己的远程工作环境',
        body: 'SSH 可以进入远程 Shell，也可以只在主机上执行一条命令。引号决定管道由本地还是远程 Shell 解释。公钥放在已授权的服务器上，私钥留在客户端。常用主机名、用户和端口可以写进 ~/.ssh/config。scp 传文件，rsync 适合增量同步，本地端口转发可访问远端运行的开发服务。',
        example: "ssh study-vm 'pwd; ls'\nscp notes.txt study-vm:~/notes.txt",
        note: '示例中的 study-vm 代表你有权使用且已配置的主机。网络经常切换的交互会话也可了解 Mosh。'
      },
      {
        title: '保留工作会话',
        body: 'tmux 把工作分成会话、窗口和窗格。可以在一个窗格运行测试，在另一个窗格编辑代码。分离会话后，程序仍在运行 tmux 的主机上。重新连入同一台主机，就能恢复此前的窗口与输出。',
        example: 'tmux new -s study\n# 按 Ctrl+B，松开后按 d 分离\ntmux attach -t study'
      },
      {
        title: '让配置随项目与机器复用',
        body: '在 ~/.bashrc 中设定提示符、PATH 和惯用别名。需要读取参数或修改当前目录时可以写函数，source 把定义加载到当前会话。把常用 dotfiles 纳入版本控制，保留机器专用配置的入口。在另一台机器上用链接接入，并检查配置依赖的工具是否已安装。',
        example: 'alias recent="ls -lt"\nmark() { saved_dir="$PWD"; }\nback() { cd "$saved_dir"; }',
        note: 'Ctrl+R 可找回历史命令。Shell 的补全和语法高亮也可以通过插件配置，终端模拟器则可调节字体、颜色、快捷键与回滚行数。'
      },
      {
        title: '扩充命令行工具',
        body: '用系统的软件包管理器安装工具并跟踪更新。rg 适合查文本，fd 适合找文件，tldr 提供常用调用方式。AI 工具可以解释选项、根据描述建议命令，也可以充当读取标准输入的文本处理器。运行生成的命令前，先读清它将处理的路径、参数和输出去向。',
        note: '比较两种替换工具时，在同一个小目录里试跑，检查是否包括隐藏文件、忽略路径，输出能否接入下一段管道。'
      }
    ],
    quiz: [
      {
        q: '要让当前 Shell 随后启动的多个程序都收到 LANG_MODE=zh，应如何设置？',
        choices: ['echo LANG_MODE=zh', 'export LANG_MODE=zh', 'alias LANG_MODE=zh'],
        answer: 1,
        explanation: 'export 把值加入当前进程的环境，之后启动的子进程会继承。echo 只打印文本。',
        hints: ['程序在启动时继承父进程的环境。', '寻找把 Shell 变量导出的内建命令。']
      },
      {
        q: '离开实验室后还想恢复远端 tmux 窗口，正确操作是什么？',
        choices: ['关闭远端主机电源', '在每个窗格输入 exit', '分离会话，稍后在同一主机重新 attach'],
        answer: 2,
        explanation: '分离会话会移走当前客户端。远端主机和 tmux 服务仍然运行时，可以再次接入原有会话。',
        hints: ['会话保存在运行 tmux 的主机上。', 'tmux 的 detach 操作会保留窗口和窗格。']
      },
      {
        q: '运行 ssh study-vm ls | wc -l 时，哪一端执行 wc？',
        choices: ['本地', '远端', '两端各执行一次'],
        answer: 0,
        explanation: '本地 Shell 先解释未加引号的管道，将 ssh 收到的远端输出接给本地 wc。若把整条管道放在 ssh 后的引号中，则交给远端解释。',
        hints: ['观察管道符是否位于引号内。', '本地 Shell 会先解析命令行中的操作符。']
      }
    ]
  },
  {
    slug: 'development-environment',
    title: '开发环境与工具',
    en: 'Development Environment and Tools',
    description: '用 Vim 的动作编辑文本，用语言服务器读懂项目，再为具体任务选择合适的编辑器功能。',
    url: 'https://missing.csail.mit.edu/2026/development-environment/',
    video: 'https://www.youtube.com/watch?v=QnM1nVzrkx8',
    sections: [
      {
        title: '理解模式与光标',
        body: 'Vim 启动时通常处于普通模式，按键表示移动和编辑。i 在光标前进入插入模式，Esc 回到普通模式。v 进入可视模式后可以扩大选择，: 打开命令行。先练一轮输入、返回、保存和退出，再引入新按键。',
        example: 'i       进入插入模式\nEsc     返回普通模式\n:w      保存\n:q      退出',
        note: '在编辑器外也能练习，例如启用 IDE 的 Vim 键位，或在自己的终端运行 vimtutor。'
      },
      {
        title: '组合动作与文本对象',
        body: '普通模式下 w 跳到下一个词的开头，$ 到行末，/ 按模式查找。用 d 删除、c 修改、y 复制，后面接移动或文本对象来确定范围。计数作用于整个动作，3w 前进三个词。i 表示文本对象内部，a 通常把边界也纳入。u 撤销，点号重复上次修改。',
        example: 'ci"     修改一对双引号里的内容\nd2w     删除跨越两次 w 移动的文本\nyy      复制整行\np       粘贴',
        note: '练习时把光标放在一段引号内的文本上，用 ci" 替换内容。再到另一段文字按点号，观察重复编辑的范围。'
      },
      {
        title: '让编辑器理解代码',
        body: '语言服务器分析工程中的类型、作用域和符号引用。编辑器通过语言服务器协议（LSP）请求悬停说明、跳转定义、列出引用和重命名。安装语言扩展后，打开项目根目录，选对解释器或工具链，让服务器能够解析依赖。',
        example: '定位一个库函数的调用处\n执行「转到定义」\n查看函数签名，再执行「查找所有引用」',
        note: '用同名局部变量检验符号重命名。只应修改引用同一个定义的位置。'
      },
      {
        title: '从补全到代理',
        body: '补全根据光标附近的代码预测下一段文本。行内对话可以针对选区说明一次小修改，代理可以跨文件调查、修改与运行验证步骤。任务越大，就越需要说明预期行为、输入边界以及判断成功的测试。阅读差异并执行测试，才知道建议是否合适。',
        note: '练习时让工具处理一个短函数，自己先写一个普通输入和一个边界输入的预期值，再与结果对照。'
      },
      {
        title: '为项目选择扩展',
        body: '开发容器可以封装一致的编译器与依赖；远程开发让编辑器连接另一台机器上的目录；协同编辑支持多人同时修改同一份文件。选一个项目痛点试用对应扩展，用同一个任务比较启用前后的步骤。',
        note: '比如项目只能在远端 GPU 机器上运行，可通过远程编辑器打开远端工作区，检查终端工作目录、解释器位置与跳转定义是否都指向该环境。'
      }
    ],
    quiz: [
      {
        q: '普通模式下，光标位于 "spring term" 的字母 p 上。要改写引号内的全部内容并保留引号，应按什么？',
        choices: ['dd', 'ci"', 'yy'],
        answer: 1,
        explanation: 'c 表示修改，i" 选中双引号内部。组合动作会保留两边的引号，并进入插入模式。',
        hints: ['先确定操作对象是双引号内的内容。', 'c 是修改，i 可表示文本对象内部。']
      },
      {
        q: '重命名一个函数时，怎样避免连其他模块里的同名局部变量也改掉？',
        choices: ['替换仓库里的所有同名字符串', '删除再新建函数文件', '用语言服务器的符号重命名，并检查差异'],
        answer: 2,
        explanation: '符号重命名根据项目分析建立定义和引用的关系。检查差异与运行测试可以确认修改范围。',
        hints: ['同样拼写的文本可以有不同的定义。', '应选择能够识别作用域与引用关系的功能。']
      },
      {
        q: '编辑器能跳转项目里的函数，却无法定位已导入的第三方库。首先检查什么？',
        choices: ['项目环境、依赖安装位置和语言服务器配置', '终端的配色方案', '是否启用 Vim 可视模式'],
        answer: 0,
        explanation: '语言服务器需要使用能解析项目依赖的环境。检查项目根目录、解释器与依赖路径后，再验证库定义跳转。',
        hints: ['问题只发生在第三方依赖上。', '定位定义需要能访问该依赖的代码或类型信息。']
      }
    ]
  }
];
