from check import browser,until,serve,open_page,network
import argparse,time,json

def test(save, all_tasks, tool_disk, chapters_only=False):
    with serve() as url,browser() as (rpc,js):
        open_page(rpc,js,url)
        if chapters_only:
            for n in [1,2,3,4,5,6,7,8,0]:
                js(f'selectChapter({n})')
                until(lambda:js(f'document.getElementById("downloadStatus").textContent.includes("第 {n+1} 章 · 已缓存")'),50)
            print('Chapter packs',js('document.getElementById("downloadTotal").textContent'),flush=True)
        else:
            js('document.getElementById("downloads").click();document.getElementById("saveAll").click()')
            until(lambda:js('document.getElementById("saveAll").hidden'),200)
            print('Full cache',js('document.querySelector("#transfer").innerText'),flush=True)
        network(rpc)
        rpc("Page.reload")
        time.sleep(1)
        until(lambda:js('document.querySelector("#splash")?.hidden'))
        assert js("chapters.map(c=>c.sections.length).join(',')")=="12,21,22,26,18,10,8,8,15"
        js("document.querySelector('#sectionSelect').value=1;document.querySelector('#sectionSelect').dispatchEvent(new Event('change'));")
        assert js("document.querySelector('.official-lesson h2').innerText.length>1")
        js("document.querySelector('#changeLang').click()")
        assert js("document.querySelector('.official-lesson h2').innerText")=="Who are we?"
        js("document.querySelector('[data-tab=quiz]').click();document.querySelector('#quizHint').click()")
        assert js("!!document.querySelector('#panel .hint')")
        js("document.querySelector('[data-tab=resources]').click()")
        assert js("document.querySelectorAll('.source-task').length")==18
        # Observe the same serial byte stream rendered by xterm. All test input goes
        # through xterm's focused textarea or the page's visible shortcut buttons.
        if tool_disk:
            js("document.querySelector('#withTools').click()")
        js("""window.transcript='';const create=window.createJSLinux;
              window.createJSLinux=opts=>{
                const write=opts.terminal.write;
                opts.terminal.write=s=>{window.transcript=(window.transcript+s).slice(-64000);write(s)};
                return create(opts)};
              document.querySelector('#enterLab').click()""")
        try:
            until(lambda:js("window.transcript.includes('TASK;1.1')"),180)
        except Exception:
            print(js("document.querySelector('#vmStatus').innerText+' '+window.transcript.slice(-2000)"),flush=True)
            raise
        def send(text):
            js("document.querySelector('#vmScreen textarea').focus()")
            for char in text:
                code=("Key"+char.upper()) if char.isascii() and char.isalpha() else ""
                rpc("Input.dispatchKeyEvent",type="keyDown",key=char,code=code,text=char,unmodifiedText=char)
                rpc("Input.dispatchKeyEvent",type="keyUp",key=char,code=code)
        def key(name,code,number):
            for kind in ("keyDown","keyUp"):
                rpc("Input.dispatchKeyEvent",type=kind,key=name,code=code,windowsVirtualKeyCode=number,
                    **({"text":"\r"} if name=="Enter" and kind=="keyDown" else {}))
        def line(text):
            send(text);key("Enter","Enter",13)
        def expect(text):
            try:until(lambda:js("window.transcript.includes("+json.dumps(text)+")"),75)
            except RuntimeError:
                print("Missing",ascii(text),ascii(js("window.transcript.slice(-2300)")),flush=True)
                raise
        print("Terminal:",js("[innerWidth,document.querySelector('#vmScreen').clientWidth,document.activeElement.tagName]"),flush=True)
        line("pwd")
        time.sleep(1)
        print("Task action:",ascii(js("window.transcript.slice(-320)")),flush=True)
        until(lambda:js("document.querySelector('#labCard .feedback').innerText.includes('Task complete')"),20)
        line("printf 'b\\na\\nb\\n' | sort | uniq -c > /tmp/counts; cat /tmp/counts")
        expect("2 b")
        line("ssh -o BatchMode=yes server 'printf REMOTE_%s_OK local'")
        expect("REMOTE_local_OK")
        line("tmux new -s interactive")
        expect("\x1b[?1049h")
        time.sleep(.8)
        line("printf 'inside-%s' tmux > /tmp/tmux-proof")
        time.sleep(1.2)
        js("document.querySelector('[data-keys=detach]').click()");expect("detached")
        js("window.transcript=''")
        line("vim /tmp/vim-proof")
        expect("[New]")
        send("iTyped in Vim")
        js("document.querySelector('[data-keys=escape]').click()")
        js("window.transcript=''")
        line(":wq");expect("775;PROMPT")
        line("printf 'VIM-%s END\\n' \"$(cat /tmp/vim-proof)\"; printf 'PANE-%s END\\n' \"$(cat /tmp/tmux-proof)\"")
        expect("VIM-Typed in Vim END");expect("PANE-inside-tmux END")
        print("Offline UI, SSH, shell pipeline, tmux detach, Vim edit, task grading: passed",flush=True)
        if tool_disk:
            line("command -v dockerd && go version && rustc --version")
            expect("go version go");expect("rustc 1.")
            print("Automatic tools mount via the page, Go/Rust/Engine availability: passed",flush=True)
        if all_tasks:
            solutions={
              "1.2":["mkdir -p notes; echo 'hello shell' > notes/first.txt"],
              "2.1":["export EDITOR=vim"],
              "2.2":["sort tools.txt | uniq > unique.txt"],
              "2.3":["ssh server hostname > remote.txt"],
              "2.4":["tmux new -d -s workshop; tmux split-window -d -t workshop; tmux attach -t workshop"],
              "3.1":["sed -i 's/Draft/Ready/' title.txt"],
              "3.2":["grep -n TODO main.py > todo.txt"],
              "4.1":["grep ERROR app.log > errors.log"],
              "4.2":["sort -nr profile.txt | head -1 > hotspot.txt"],
              "5.1":["git add README.md"],
              "5.2":["git add guide.txt && git commit -m guide"],
              "6.1":["make package"],
              "6.2":["grep course-tools requirements.lock > release.txt"],
              "7.1":["cat AGENTS.md"],
              "7.2":["echo 42 > answer.txt && make check"],
              "8.1":["cat CONTRIBUTING.md"],
              "8.2":["cat environment.txt repro.txt > report.txt"],
              "9.1":["grep '^FAIL' ci.log > failures.txt"],
              "9.2":["echo 'All checks passed' > actual.txt && make test"]}
            for task,commands in solutions.items():
                js("window.transcript=''")
                line("lab "+task);expect("TASK;"+task)
                for command in commands:line(command)
                if task=="2.4":
                    expect("\x1b[?1049h");time.sleep(.5)
                    js("document.querySelector('[data-keys=detach]').click()")
                expect("PASS;"+task)
            assert js("chapters.reduce((sum,c,i)=>sum+record(i).labDone.length,0)")==20
            print("All 20 tasks completed through real guest commands and page grading",flush=True)
        if save:
            js("document.querySelector('#saveVM').click()")
            until(lambda:js("document.querySelector('#vmStatus').innerText.includes('Session saved')"),180)
            rpc("Page.reload")
            until(lambda:js("document.querySelector('#startVM')?.innerText==='Resume session'"))
            js("document.querySelector('#startVM').click()")
            until(lambda:js("document.querySelector('#vmStatus').innerText.includes('Session restored')"),120)
            assert js("document.querySelector('#labCard .feedback').innerText.includes('Task complete')")
            line("printf 'RESTORED-%s\\n' \"$(cat /tmp/vim-proof)\"")
            until(lambda:js("document.querySelector('.xterm-accessibility-tree')?.textContent.includes('RESTORED-Typed in Vim')"))
            print("Reload, snapshot/terminal restoration, VM filesystem persistence: passed",flush=True)

if __name__=="__main__":
    parser=argparse.ArgumentParser();parser.add_argument("--save",action="store_true")
    parser.add_argument("--all-tasks",action="store_true");parser.add_argument("--tools",action="store_true")
    parser.add_argument("--chapters-only",action="store_true")
    args=parser.parse_args();test(args.save,args.all_tasks,args.tools,args.chapters_only)


