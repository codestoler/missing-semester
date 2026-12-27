(() => {
  const materials = '"$HOME/course/official-labs"';
  const here = command => 'cd ' + materials + ' && ' + command;
  const edit = files => 'cd "$(mktemp -d)" && cp ' +
    files.map(name => materials + '/' + name).join(' ') + ' .';
  const clone = 'cd "$(mktemp -d)" && git clone ' + materials +
    '/course-history.bundle classroom && cd classroom';

  window.OFFLINE_LABS = {
    'course-shell': [
      {
        title: '第 3、14 题 · 带空格的脚本名',
        command: here('cd globs && ls -R'),
        note: '比较 *.txt 与 file?.txt 的匹配范围，再把 find 的文件名传给 xargs 和 wc。目录里有两个脚本，其中一个路径包含空格。'
      },
      {
        title: '第 15 题 · 统计课程页面',
        command: here('curl -s "file://$PWD/lectures.html"'),
        note: '这是从官方目录提取的九条课程记录。给 curl 接上 grep，找出每讲只出现一次的标记，再与列表核对。'
      },
      {
        title: '第 16 题 · 用 jq 筛选版本',
        command: here('curl -s "file://$PWD/people.json" | jq .'),
        note: '此离线等效样本包含 6 条合成记录。严格筛选 version 大于 6 时应保留 3 个姓名，恰好等于 6 的记录应被排除。'
      },
      {
        title: '第 17 题 · 用 awk 交换字段',
        command: here('cat columns.txt'),
        note: '前 3 行对应原题测试，第四行补充等于 100 的边界。筛选第二列后，按要求交换第一和第三列。cities.csv 可继续练习按逗号分列。'
      },
      {
        title: '第 18 题 · 分析一份命令历史',
        command: here('cat shell-history.txt'),
        note: '用这 10 条虚构的历史记录构建统计管道。先区分“完整命令行”和“命令名”，再解释二者排行榜为何不同。'
      }
    ],
    'command-line-environment': [
      {
        title: '退出状态 · 捕捉偶发故障',
        command: here('state=$(mktemp -d)/count && bash occasional-failure.sh "$state"'),
        note: '终端中已留下 state 变量。对同一计数文件再次调用脚本，每 4 轮会有 1 轮失败。实现循环，捕获标准输出和标准错误，再检查失败轮次。'
      }
    ],
    'development-environment': [
      {
        title: 'Vim 综合示范 · 修复 FizzBuzz',
        command: edit(['fizzbuzz.py', 'fizzbuzz.expected']) + ' && vim fizzbuzz.py',
        note: '在新建的临时目录中编辑官方起始文件。保存退出后运行 python3 fizzbuzz.py | diff -u fizzbuzz.expected -。没有差异时程序通过全部 20 行对照。'
      },
      {
        title: '第 3 题 · 让 Vim 理解 Python 项目',
        command: here('sh lsp/start.sh'),
        note: '等待 :LspStatus 显示 running，光标位于 scale_score 时用 K 查看签名、gd 跳到定义、Ctrl+O 返回。:LspRename 可将它跨文件改名，打开 diagnostics.py 用 :LspDocumentDiagnostics 查拼写错误。'
      },
      {
        title: '代码智能 · Vim 与 LSP 操作指引',
        command: here('less lsp/GUIDE.txt'),
        note: '按原讲义顺序练习模态编辑、项目与标准库导航，再做跨文件重命名和诊断。q 退出说明；pylsp、Jedi、Pyflakes 和 Vim 插件全部位于本地镜像。'
      }
    ],
    'version-control': [
      {
        title: '第 2、4、5 题 · 查询真实课程提交',
        command: clone + ' && git log --graph --oneline --all -8',
        note: '离线仓库保留 README.md 和 _config.yml 的 25 个相关历史提交。用 log 查询 README 的最近作者，用 blame 与 show 追溯 collections: 一行，还可在副本中练习 stash 和别名。过滤后的提交哈希与上游不同。'
      },
      {
        title: '拓展 · 用 bisect 定位首次变化',
        command: clone + ' && git log --reverse --oneline -- _config.yml',
        note: '在独立副本中找出 collections: 配置首次出现的提交。用当前版本和最早版本界定范围，每次检查该行是否存在，最后与 git log -S 的结果对照。'
      }
    ],
    'agentic-coding': [
      {
        title: '第 5 题 · 给人工与代理同一份输入',
        command: edit(['code-quality-excerpt.md']) + ' && wc -l code-quality-excerpt.md',
        note: '保存这一份原讲义节选，在本地用编辑器或命令行完成 Markdown 列表符替换。可把相同材料带到有代理的环境，对照两种做法的差异。'
      }
    ],
    'beyond-code': [
      {
        title: '第 2 题 · 评读真实提交说明',
        command: clone + ' && git log --oneline --all',
        note: '任选两个真实提交，先只读说明，再用 git show 看差异。把其中一个说明改写成“问题、修改、影响”三部分，区分记录中的证据与自己的推测。'
      }
    ],
    'code-quality': [
      {
        title: '第 6 题 · 修改 Markdown 列表符',
        command: edit(['code-quality-excerpt.md']) + ' && vim code-quality-excerpt.md',
        note: '节选内有 28 个行首列表标记，还有单词、日期、链接中的连字符。替换后与 ~/course/official-labs/code-quality-excerpt.md 做 diff，确认改动范围。'
      },
      {
        title: '第 7 题 · 正则与 JSON 解析',
        command: here('cat names.jsonl'),
        note: '三条单行 JSON 分别包含普通姓名、转义引号、字段顺序变化。比较文本捕获和解析器的结果，检查姓名中真正包含的双引号。'
      }
    ]
  };
})();
