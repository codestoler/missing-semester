// English copy follows the same chapter and question order as the Chinese edition.
// Answer keys, commands, file paths and saved progress are shared between editions.
const English = {
  descriptions: [
    "Start with one command, navigate the filesystem and connect small programs into a reusable pipeline.",
    "Use arguments, processes and sessions to run commands locally and on remote machines.",
    "Edit with Vim motions, explore projects with a language server and choose the right editor features for each task.",
    "Find the first point where a program goes wrong and measure which code is worth optimizing.",
    "Explore snapshots, references and staging. Split commits, merge branches and trace changes.",
    "Turn working code into a package you can install and deploy on another machine.",
    "Write verifiable tasks for coding agents and use test results to guide their next change.",
    "Explain engineering decisions, write reproducible bug reports and give actionable feedback in code reviews.",
    "Check changes with formatters, static analysis, tests and CI. Use regular expressions to locate text precisely."
  ],
  quizzes: [
    [
      ["Starting in /home/lin/course/notes, what does pwd print after cd ../..?", null,
       "The first .. takes you to course and the second to lin.", "Read the path from right to left.", "After the first .. you are in /home/lin/course."],
      ["colors.txt contains red, blue and red on separate lines. Which command counts red twice?",null,
       "uniq groups adjacent identical lines. Sorting puts the two red lines together so uniq -c prints 2 red.", "Are the two red lines adjacent?", "Group identical lines before counting them."],
      ["How can you save a report to result.txt and keep diagnostics on the terminal?",null,
       "By default, > redirects standard output. Diagnostics on standard error still reach the terminal.", "Results and diagnostics usually use separate streams.", "Descriptor 1 is stdout and 2 is stderr."]
    ],[
      ["How do you pass LANG_MODE=zh to programs started later by this shell?",null,
       "export adds the variable to the environment inherited by child processes. echo prints text.", "Child processes inherit their parent's environment.", "Look for the shell builtin that exports variables."],
      ["How do you return to your remote tmux windows after leaving the lab?",
       ["Power off the remote machine","Type exit in every pane","Detach and later reattach on the same host"],
       "Detaching disconnects the client. The session stays available while the host and tmux server keep running.", "Which machine owns the session?", "Detaching preserves windows and panes."],
      ["Where does wc run in ssh study-vm ls | wc -l?",["Locally","On the remote host","Once on each host"],
       "The local shell parses the unquoted pipe and feeds the SSH output to a local wc. Quoting the whole pipeline would let the remote shell parse it.", "Is the pipe inside quotes?", "The local shell parses operators first."]
    ],[
      ['In Vim Normal mode the cursor is on p in "spring term". How do you replace everything inside the quotes and keep both quotes?',null,
       'c changes text. The i" text object selects the contents of the double quotes. Vim then enters Insert mode.', "Identify the text object inside the quotes.", "c means change and i means inside."],
      ["How can you rename a function without renaming unrelated local variables with the same spelling?",
       ["Replace every matching string","Delete and recreate the file","Use the language server’s symbol rename and review the diff"],
       "A symbol rename connects references to their definitions. Review the diff and run tests to verify the scope.", "Two names can have the same spelling and different definitions.", "Look for a feature that understands scope and references."],
      ["Your editor can find project functions but cannot navigate to an imported library. What should you check first?",
       ["Project environment, dependency paths and language server settings","Terminal colors","Whether Vim Visual mode is active"],
       "The language server must resolve dependencies. Check the root directory, interpreter and library paths.", "Only external dependencies are affected.", "Navigation requires the library source or type information."]
    ],[
      ["A merge has [3, 7] left on one side and [2, 8] on the other. It emits 8 next. What should you inspect first?",
       ["The final print format","The index used to select the right-hand value","The log size"],
       "The right cursor should point at 2. Compare the value tested with the value appended.", "The next item is the smaller of the two heads.", "Compare the indices used for comparison and output."],
      ["An identifier is wrong at the end of a recorded run. How can you locate the write that changed it?",
       ["Set a watchpoint in replay and continue backward","Increase every request timeout","Print the identifier only at startup"],
       "A watchpoint and reverse execution can stop at the last instruction that changed the value.", "You know which value is wrong.", "Watchpoints stop on changes. Replay lets you move backward."],
      ["A run takes 9 seconds of real time but only 0.3 seconds of user plus system time. What should you investigate?",
       ["Rewrite arithmetic loops immediately","Count all 9 seconds as CPU time","Check for file, network or lock waits"],
       "The gap suggests waiting. System call timings and resource monitors can help identify the cause.", "Wall time continues while a process waits.", "CPU time accrues when the process is scheduled."],
      ["What does a wide frame on a CPU flame graph tell you about a call path involving parse?",
       ["It ran last","The call path appears in many samples","It leaked the most memory"],
       "Width reflects samples sharing the stack prefix. Inspect deeper frames to distinguish self time from time in callees.", "Separate width from stack depth.", "CPU sampling captures call stacks."]
    ],[
      ["You stage v1, edit the working copy to v2 and run git commit. What gets committed?",
       ["v2","v1","Both become parents"],
       "Git snapshots the index. The later edits remain in the working tree and show up in git diff.", "Which area does git commit record?", "The file contained v1 at the last git add."],
      ["How can you find out why a line in a configuration file changed?",
       ["Run stash and immediately pop","Check the directory timestamp","Use blame to find the commit and show to read the message and diff"],
       "blame links a line to a commit. show supplies the surrounding context.", "Find the commit that last changed the line.", "Read its message and adjacent edits."],
      ["Two branches changed the same sentence differently. Git inserted conflict markers. What next?",
       ["Reconcile the intent, edit the file, stage it and finish the merge","Leave the markers in the final text","Delete all branches"],
       "Choose the final wording, remove the markers, stage the resolved file and finish the merge.", "Markers separate competing versions.", "Tell Git which content belongs in the merge result."],
      ["A file was deleted in a new commit. What happens when you check out an older commit that included it?",
       ["The file is empty","The older snapshot still contains the file","The deletion applies to all history"],
       "The new commit records a changed directory. The older commit still references its original tree.", "Does a new commit rewrite existing objects?", "Compare the root trees of the two commits."]
    ],[
      ["Why does python run the project interpreter after you activate a virtual environment?",
       ["The shell rewrites the source","The environment’s executable directory comes first in PATH","System Python is overwritten"],
       "Activation changes the current shell environment so executable lookup finds the project interpreter first.", "Compare PATH before and after activation.", "Executables are searched in directory order."],
      ["A project allows widget>=2,<3. What should you keep to deploy the exact dependency set you tested?",
       ["Only the README","Only the installation timestamp","A lockfile and the corresponding runtime information"],
       "The lockfile records resolved versions. Pinning the build and runtime environment also reduces differences between machines.", "The same range can include new releases next month.", "Record transitive dependencies too."],
      ["An app and cache run as separate Compose services. How should the app address the cache?",
       ["The service name cache and its listening port","localhost inside the app container","The developer’s hostname"],
       "Compose resolves service names. localhost refers to the calling container.", "Each container has its own network view.", "Service names resolve on a shared Compose network."],
      ["You built a wheel for CPython 3.12 on macOS ARM64. What should you offer Linux x86_64 users?",
       ["Rename the file extension","A compatible build or source package with build instructions","Your virtual environment directory"],
       "Compiled code targets a specific platform. Provide suitable binaries or a way to build from source.", "Native extensions depend on the CPU, OS and Python ABI.", "Installers use wheel compatibility tags."]
    ],[
      ["An agent reports a fix for duplicate exports. Which evidence best verifies it?",
       ["A deduplication variable was added","A regression test matching the requirement fails before the fix and passes afterward","The agent explains its reasoning again"],
       "The same test demonstrates both the original bug and the corrected behavior.", "Turn the report into an input and expected output.", "Check both the assertion and the before-and-after results."],
      ["How can you keep an occasional long release checklist from filling every conversation?",
       ["Paste it into every chat","Copy it into each source file","Store it as an on-demand skill with a short description"],
       "A description helps select a workflow. Its full instructions only need loading for relevant tasks.", "Separate everyday conventions from occasional procedures.", "Expose the purpose first and load details when needed."],
      ["Two agents implement search and export and both run tests. How can they avoid interfering with each other?",
       ["Give each change a separate worktree, verify independently and integrate","Share a directory and switch branches concurrently","Ask each agent for a final summary"],
       "Separate worktrees isolate file changes and tests. Run tests again after integration.", "Switching branches changes the files in a working directory.", "Git allows separate directories to check out different branches."]
    ],[
      ["A CSV importer drops the final row. Which report helps maintainers most?",
       ["Upload the whole working directory and request an urgent reply","Say the program is unstable and give the runtime","Include the version, two synthetic rows, import steps and expected versus actual output"],
       "A minimal example and precise environment let maintainers reproduce the issue and write a regression test.", "Imagine the report is all the maintainer can see.", "Make the expected and actual results easy to compare."],
      ["A reviewer spots a first-item access on an empty list. Which comment helps most?",
       ["Could we add an empty-list test? Reading the first item here throws and blocks the first import.","This list code looks inelegant.","Rename every variable."],
       "The comment names the triggering input, the behavior, the impact and a way to test the fix.", "Identify the input that triggers the issue.", "Explain the impact and suggest a check."],
      ["The code clearly sorts by entry time. Which comment is worth keeping?",
       ["Start sorting here","Paper inventory sheets follow entry order. Reordering would break page references.","The next line calls the sort function"],
       "The comment explains an external constraint that affects future changes.", "What might a maintainer miss when switching to title order?", "Document information the code cannot express on its own."]
    ],[
      ["A test suite executes every line of a tax function. How do you verify rounding?",
       ["Run the same suite ten times","Assert expected amounts on both sides of a rounding boundary","Set the coverage target to 100%"],
       "Coverage alone cannot determine assertion quality. Boundary cases expose incorrect rounding.", "Executing a line only shows that control reached it.", "Which test would fail if the rounding rule changed?"],
      ["How should CI block merges when formatting violates the project style?",
       ["Run the formatter in check mode and fail on a nonzero exit","Auto-fix files and report success","Only document the command in the README"],
       "Check mode reports formatting problems in the submitted files. Require that check before merging.", "CI should validate the submitted files.", "The workflow needs a reliable failure signal."],
      ["A JSON name can contain escaped quotes and keys can change order. How should you read it?",
       ["Take the text between the first two quotes","Take everything after the first colon","Decode with a JSON parser and look up the key"],
       "A parser preserves field boundaries and decodes escape sequences.", "Would changing key order affect your result?", "A standard parser handles escapes and nesting."]
    ]
  ],
  labs: [
    [
      ["Show your working directory","Print the absolute path of the current working directory.","Find the command that prints the working directory. Use help to list shell builtins.","Type pwd and press Enter."],
      ["Write your first note","Create a notes directory here and write hello shell to notes/first.txt.","Create the directory with mkdir. Redirect the output of echo with >.","mkdir -p notes\necho 'hello shell' > notes/first.txt"]
    ],[
      ["Export a variable","Set EDITOR to vim and export it.","export passes variables to child processes.","Run export EDITOR=vim and check with echo $EDITOR."],
      ["Build a unique list","Write the distinct tools in tools.txt to unique.txt in alphabetical order, one per line.","Sort first to bring duplicates together, then filter and redirect.","sort tools.txt | uniq > unique.txt"],
      ["Run a command over SSH","Connect to server with OpenSSH and save the remote hostname output to remote.txt here.","The alias server points to the guest SSH service. Key login is configured for student.","Run ssh server hostname > remote.txt, then cat remote.txt."],
      ["Detach and reattach tmux","Create a tmux session named workshop with two panes. Detach, reattach and detach again. Leave it running for the check.","Run tmux new -s workshop. Press Ctrl+B followed by % to split. Press Ctrl+B then d to detach.","Run tmux attach -t workshop. Detach again and check tmux list-panes -t workshop."]
    ],[
      ["Edit a line in Vim","Open title.txt in Vim, replace Draft with Ready, save and quit.","Open vim title.txt and use a colon command to substitute the word.","vim title.txt\n:s/Draft/Ready/\n:wq"],
      ["Find a TODO","Save matching TODO lines from main.py to todo.txt with line numbers.","Use the -n option of grep for line numbers.","grep -n TODO main.py > todo.txt"]
    ],[
      ["Filter the error log","Save every line containing ERROR from app.log to errors.log in its original order.","Filter with grep and redirect its output.","grep ERROR app.log > errors.log"],
      ["Find the hotspot","Each line of profile.txt contains a sample count and a function name. Write the line with the highest count to hotspot.txt.","Sort numerically in descending order and take the first line.","sort -nr profile.txt | head -n 1 > hotspot.txt"]
    ],[
      ["Stage one file","Stage only README.md in this repository. Leave scratch.txt unstaged.","Inspect git status, then name the file explicitly in git add.","git add README.md"],
      ["Commit a snapshot","Stage guide.txt and commit it with a message.","Select the content with git add and use git commit -m for the message.","git add guide.txt\ngit commit -m 'Add guide'"]
    ],[
      ["Build a release","Read the Makefile and run the package target to build dist/guide.txt from guide.txt.","Use cat Makefile to inspect the targets and run make with the target name.","Run make package and inspect ls dist."],
      ["Verify a pinned version","Save the complete pinned entry for course-tools to release.txt.","Find the line containing the package name and version in requirements.lock.","grep course-tools requirements.lock > release.txt"]
    ],[
      ["Read project instructions","Display AGENTS.md to check the scope and test commands before delegating changes.","List files with ls and read short text files with cat.","cat AGENTS.md"],
      ["Verify the result","Correct answer.txt so it contains 42, then pass make check.","Compare the expected value with the draft and run the check after editing.","echo 42 > answer.txt\nmake check"]
    ],[
      ["Find contribution guidelines","Display CONTRIBUTING.md and read the project requirements before contributing.","List the files and find the contributor guide.","cat CONTRIBUTING.md"],
      ["Prepare a bug report","Combine environment.txt followed by repro.txt into report.txt.","cat reads files in order. Redirect the combined output with >.","cat environment.txt repro.txt > report.txt"]
    ],[
      ["Analyze CI results","Write only the lines starting with FAIL in ci.log to failures.txt.","The ^ anchor matches the beginning of a line.","grep '^FAIL' ci.log > failures.txt"],
      ["Fix a snapshot test","Compare actual.txt with expected.txt, fix the spelling and run make test.","Run make test first to see the diff. Fix actual.txt with Vim or redirection.","echo 'All checks passed' > actual.txt\nmake test"]
    ]
  ].map(group=>group.map(([title,task,...hints])=>({title,task,hints}))),

  // Exercise summaries, with two hints per item.
  originals: [
    [
      ["Check your shell","Identify a working Unix shell. On Windows you can use WSL or a Linux VM.","Look at the SHELL variable.","echo \"$SHELL\" shows your login shell. Check the current process with ps -p $$."],
      ["Read permissions","Inspect a long listing of / and decode the first ten characters for a file and a directory.","Separate the file type from the permissions.","After the type, read three groups of three for owner, group and others."],
      ["Compare globs","Create text files and compare stars, question marks and braces. Why quote patterns passed to find?","Check which program expands each pattern.","Use printf to inspect arguments. ? matches one character, * matches any number and {a,b} generates two alternatives."],
      ["Quote literal text","Compare single, double and ANSI-C quotes. Print a dollar sign, an exclamation mark and a real newline.","Check which quotes allow expansion.","Use a backslash followed by n inside ANSI-C quotes, then print the string with printf %s."],
      ["Route output streams","List one existing and one missing path. Save results and errors separately, then together.","Identify stdout and stderr.","Use > and 2> separately. To combine them, redirect stdout first and add 2>&1."],
      ["Conditional directory creation","Write one line that creates /tmp/mydir only if missing. Run it twice.","Test whether the directory exists.","Use || to run a command when the test fails."],
      ["Why cd is a builtin","Explain why a standalone program cannot change its parent shell’s working directory.","Try changing directories in a subshell.","Compare pwd in the parent afterward. Each process has its own working directory."],
      ["Check a file argument","Write a script that reports whether its first argument names a regular file. Test both outcomes.","Quote the filename to preserve spaces.","Try if test -f \"$1\" with an existing file and a missing path."],
      ["Check the execute bit","Try running the previous script with ./ before and after granting execute permission.","Inspect the mode with ls -l.","Use chmod +x and compare running the file directly with passing it to a shell."],
      ["Trace commands","Enable set -x in a short script and compare expanded commands with program output.","Examine the trace after variable expansion.","Toggle set -x and set +x and capture stderr separately."],
      ["Date a backup","Copy notes.txt to a filename containing today’s year, month and day. Keep the extension.","Use command substitution for the date.","Insert $(date +%F) in the destination name and compare both files."],
      ["Pass a test command","Adapt the flaky-test loop to run the command and arguments its caller supplies.","Preserve the boundary of each argument.","Replace the fixed command with \"$@\" and test an argument containing spaces."],
      ["Count extensions","List the five most frequent file extensions among regular files under your home directory.","Extract the suffix of each filename.","Sort, count with uniq -c, sort numerically in reverse and take five rows."],
      ["Pass filenames as arguments","Use find and xargs to count lines in every .sh file, including paths with spaces.","Spaces make unsafe filename separators.","Pair find -print0 with xargs -0 and wc -l."],
      ["Count lectures","Read the course page with curl. Count lectures with grep and verify the result against the listing.","Find a marker that appears once per lecture.","Inspect matches first. Use grep -o to separate multiple matches on a line."],
      ["Filter JSON names","Use jq to print only the names of records where version is greater than 6.","Iterate through the array before filtering.","Use select on .version, then extract .name. Add -r for plain text."],
      ["Filter and reorder fields","Keep rows with a second column above 100 and exchange the first and last columns.","Use an awk condition on $2.","Print $3, $2, $1 in that order. Test below, at and above 100."],
      ["Analyze shell history","Explain each stage of the log pipeline and adapt it to find frequently used commands.","Compare complete command lines with command names.","Inspect your history format, strip timestamps and extract names before counting."]
    ],[
      ["Leading hyphens","Create -myfile in a temporary directory. Explain how -- affects option parsing.","Consider how a program distinguishes flags from paths.","Compare -myfile, -- -myfile and ./-myfile."],
      ["Customize ls","Show hidden entries, human-readable sizes, newest modifications first and color.","Consult the ls manual for each option.","On GNU systems try ls -laht --color=auto. Check your platform’s color option."],
      ["Compare environments","Use two process substitutions to diff printenv and export. Explain the formatting differences.","Pass both outputs as file arguments to diff.","printenv lists key-value pairs. Bash export may include declarations, quoting and unset names."],
      ["Bookmark a directory","Write Bash functions marco to remember the current path and polo to return to it.","Store the value of PWD in the current shell.","Source the functions, quote the variable in cd and test a path with spaces."],
      ["Capture a flaky failure","Repeat the supplied script until it fails. Show the output and errors and report how many runs it took.","Use the exit status as the loop condition.","Increment the counter before each attempt and capture both streams for the failing run."],
      ["Manage a job","Suspend your test sleep, resume it in the background, find it with pgrep and stop that job with pkill.","Try Ctrl+Z, jobs and bg.","Verify the full command matches only your test job before using the same precise pattern with pkill."],
      ["Wait for a process","Make ls wait for a background sleep. Write pidwait to wait from a separate Bash session.","The wait builtin knows the shell’s own children.","For your own test PID, poll with kill -0 and sleep briefly between checks."],
      ["Find recent files","Locate the most recently modified regular file recursively, then order all files by modification time.","Print a sortable timestamp before each path.","GNU find -printf supports %T@. Sort the first field numerically in descending order."],
      ["Configure tmux","Learn basic tmux operations and apply one configuration change.","Choose a setting with a visible effect.","Edit ~/.tmux.conf, reload it and verify the result in your session."],
      ["Correct a typo","Make dc an alias for cd and check argument handling.","Define the alias in your interactive shell.","Run alias dc=cd, change directories with dc and check pwd."],
      ["Choose useful aliases","Identify the ten commands you use most and decide which to shorten.","Count full history entries.","Sort, count and rank by frequency. In Zsh try history 1 for a longer listing."],
      ["Create a dotfiles repository","Create a directory for your configuration files and put it under version control.","Choose a dedicated directory.","Run git init there and verify with git status."],
      ["Save a customization","Track one program’s settings and make a visible change.","Identify the configuration file the program loads.","Restart the program, inspect git diff and commit the relevant lines."],
      ["Automate installation","Install your dotfiles on a new machine using a script or a configuration manager.","Map each tracked file to the path its program expects.","Consider symlinks. Preserve existing files and verify each link target."],
      ["Test a clean setup","Try installation in a fresh VM and check that the settings take effect.","Start with an unconfigured account.","Open a fresh shell or restart the program and look for your earlier change."],
      ["Migrate more tools","Move the rest of your everyday tool settings into the dotfiles repository.","Handle one tool at a time.","Verify each change and give it a separate, reversible commit."],
      ["Publish dotfiles","Publish your reviewed dotfiles repository on GitHub.","Check tracked files and history for private values first.","Configure the remote, push and test the installation from a fresh clone."],
      ["Prepare SSH keys","Check for a suitable key pair on your client. Generate one for your own practice VM if needed.","Distinguish the public key from the private key.","Use the lecture’s Ed25519 option, set a passphrase and consider ssh-agent."],
      ["Name the VM","Create an SSH entry called vm with the user, address, identity and local forwarding settings.","Use a Host block in ~/.ssh/config.","Set IdentityFile and forward local port 9999 to the VM’s localhost port 8888 with LocalForward."],
      ["Install a public key","Authorize your client public key on your VM account and verify login.","Keep the private key on the client.","Use ssh-copy-id vm and test a new ssh vm connection."],
      ["Reach a VM service","Serve the exercise directory on the VM’s port 8888 and access it on client port 9999.","Keep the forwarding session connected.","Visit http://localhost:9999 on the client and verify the directory listing."],
      ["Configure VM login","Disable SSH password authentication and root login on your practice VM. Verify normal key login.","Keep an existing session open and confirm key access first.","Check PasswordAuthentication and PermitRootLogin, validate the config, reload and test a second connection."],
      ["Test reconnection","Connect to the practice VM with Mosh, briefly disconnect the virtual network and reconnect.","Record the session state before disconnecting.","Compare the working directory or running program after reconnection."],
      ["Forward in the background","Use ssh -N and -f to keep the previous port forward active in the background.","Look up the options for skipping a remote command and backgrounding SSH.","Use the existing vm forward and test the local port after the prompt returns."]
    ],[
      ["Practice modal editing","Use Vim bindings in your editor and shell for a month. Track inefficient actions.","Keep a list of repetitive edits.","Describe each edit as an intention and look for a motion, text object or repeat command."],
      ["Try VimGolf","Transform an input into the target text and reduce your keystroke count.","Find repeated movements or edits.","Try counts, dot repeat and text objects."],
      ["Check language intelligence","Configure an editor extension and language server for a project. Test navigation into dependencies.","Compare symbols inside and outside your project.","If only dependencies fail, inspect the selected toolchain and library paths."],
      ["Test an extension","Install a useful editor extension and verify it on a real task.","Pick a concrete operation you can compare.","Use the same file, record the command and compare results."]
    ],[
      ["Debug a merge","Implement the supplied merge sort with its original mistake. Find the first wrong selection, fix it and verify order and count.","Watch the values compared and appended.","When the right side wins, the read and increment should use the right cursor."],
      ["Trace a changed value","Use the watchpoint report to explain an altered identifier. Correct the bounds and test adjacent records.","Start at the unexpected value and locate the last change.","Bound the loop by the actual length and compare neighboring records before and after the update."],
      ["Read an ASan report","Trace the buffer from allocation to last access. Propose an ownership fix and a regression check.","Identify allocation, access and release stacks.","Release after the last valid use and verify each allocation is freed once."],
      ["Observe file access","Group the system calls made by a directory listing. Then identify files opened by a local program that reads configuration.","Focus on file-related calls.","Check paths, return values and errors. Separate startup libraries from application settings."],
      ["Check an AI explanation","Ask a model about a confusing diagnostic. Test its claim on a small input and compare the behavior before and after the fix.","Request a prediction that can be checked.","Verify a predicted breakpoint value or a minimal change that should affect the result."],
      ["Interpret perf counters","Run perf stat on a local computation. Explain the work performed and signs of scheduling or memory activity.","Compare instructions with CPU cycles.","Calculate instructions per cycle and interpret context switches and page faults separately."],
      ["Trace a hotspot","Build the numeric example with debug symbols. Sample it with perf, interpret costly call paths and draw a flame graph.","Inspect both self and inclusive costs.","Export with perf script, collapse matching stacks and render the result."],
      ["Benchmark alternatives","Use hyperfine to compare two equivalent tools or implementations. Report input, conditions, mean time and variation.","Verify both produce equivalent results.","Match warmups and run counts. Repeat if the difference is close to the noise."],
      ["Observe CPU affinity","Watch three workers in htop, restrict them to two available logical CPUs with taskset and explain utilization.","Separate runnable processes from running processes.","The scheduler can run at most two of these workers simultaneously on the allowed CPUs."],
      ["Identify a listener","Run a test HTTP service on loopback port 4444, find the listener and verify it disappears after stopping your service.","Inspect the local port and owning PID.","Check ss -ltnp, press Ctrl+C in the service terminal and repeat the check."]
    ],[
      ["Draw a commit graph","Work through Pro Git or Learn Git Branching. Draw commits and references around each operation.","Mark HEAD before switching branches.","Add each commit and its parent edges, then move the current branch reference."],
      ["Investigate course history","Graph the course repository. Identify the last README.md author and the commit message for collections: in _config.yml.","Use file history for one question and line history for the other.","Try git log -1 -- README.md, then git blame _config.yml and git show."],
      ["Deletion and history","Commit a harmless placeholder in a disposable repository. Follow the linked cleanup guide and inspect older snapshots on all branches.","Deleting a current file leaves earlier snapshots intact.","In the practice copy check all relevant refs and verify the path with git log --all -- followed by the filename."],
      ["Stash changes","Edit a tracked file, stash it, inspect the working tree and history, then restore the edit.","Compare git status before and after stashing.","Inspect git log --all --oneline and git stash list, then use git stash pop."],
      ["Make a graph alias","Define graph to show all refs, branch structure, decorations and one-line commits. Compare it with the full command.","Configure a Git alias for log.","Set alias.graph to log --all --graph --decorate --oneline and run git graph."],
      ["Ignore temporary files","Configure a global personal ignore file for editor or OS artifacts. Test a matching file.","Find the global exclusion setting.","Set core.excludesFile and inspect the matching rule with git check-ignore -v."],
      ["Propose a course change","If you find an actionable issue, fork the course site and propose a focused fix with a rationale and verification. Skip if none applies.","Keep the change on its own branch.","Review the diff and describe the page location and intended result in the pull request."],
      ["Resolve a conflict","In a temporary recipe repository edit one line differently on two branches. Merge both, reconcile and inspect the graph.","Compare both versions before choosing the final text.","Remove conflict markers, stage the file, finish the merge and inspect git log --graph --oneline."]
    ],[
      ["Inspect activation","Compare environment variables and Python lookup before activation, after activation and after deactivation.","Look for PATH changes.","Use type deactivate in Bash and compare command -v python at each step."],
      ["Build a Python package","Create a module and pyproject.toml. Install in a separate environment and compare the lockfile with declared dependencies.","Identify direct and transitive requirements.","Try uv lock and uv build. Install the wheel in a clean environment and import from outside the source tree."],
      ["Build the course site","Clone the course repository and run its site locally with Docker Compose. Inspect the exposed page and logs.","Read the project’s build instructions.","Check docker compose config, use docker compose ps for ports and inspect the logs."],
      ["Connect Python to Redis","Build a Python image and declare the app and Redis in Compose. Verify an actual write and read.","Put both services on the same network.","Use the Redis service name and container port. Retry while the service starts."],
      ["Publish a package and image","Test a versioned release on TestPyPI. Build an image, publish under your GHCR namespace and pull it for verification.","Install the exact package version in a clean environment.","Check the container entry point and keep registry secrets in your credential manager."],
      ["Deploy a static page","Configure GitHub Pages for your site. Test styles and links, and optionally connect your domain.","Check the configured publishing source.","Use relative assets for repository subpaths. Configure both Pages and DNS for a custom domain."]
    ],[
      ["Compare four workflows","Try the same small feature manually, with completion, with editor chat and with an agent. Compare time, context and omissions.","Start from the same clean version.","Record what you personally changed or reviewed each time."],
      ["Trace unfamiliar code","Ask an agent to locate a feature’s entry point and implementation, then verify the calls.","Request files, functions and callers.","Follow references from the entry point yourself."],
      ["Build through conversation","Create a small application through an agent conversation. Test it yourself and track which feedback changed the result.","Define sample inputs and outputs first.","Try empty lists, duplicate titles and missing authors."],
      ["Compare agent features","Set a project instruction, an on-demand skill and a specialized assistant. Test when each applies.","Use different tasks to trigger each feature.","Compare the assistant’s review summary with loading the full review procedure."],
      ["Repeat a document conversion","Standardize Markdown bullets with an agent, then ask for a reusable command and test a second document.","Check whether the first run edited the file directly.","Preview the result and diff. Verify indentation and body text."],
      ["Check isolation","Run a small agent task in a dedicated container or VM. Inspect the effects of workspace and approval settings.","Start with a draft or a test run.","Compare the action log with the allowed scope and restore the snapshot afterward."]
    ],[
      ["Identify useful comments","Find comments documenting constraints, specifications or pitfalls. Explain what readers would lose without them.","Read adjacent code before reading the comment.","Compare your initial explanation with the context in the comment."],
      ["Rewrite a commit message","Compare two messages, inspect the weaker commit and rewrite its motivation, approach and impact.","Review the actual diff.","Separate verifiable facts from motives that require confirmation."],
      ["Read as a newcomer","Evaluate three project READMEs. Can a newcomer identify the purpose and first steps?","Find an example and installation steps.","Time each search and flag places where you had to guess."],
      ["Evaluate an open issue","List what a maintainer already knows and what they still need to ask.","Check the environment, input and observed results.","Rewrite the reproduction steps and mark every assumption."],
      ["Minimize a reproduction","Reduce code, data and configuration while keeping an ordinary bug reproducible.","Remove one group of unrelated inputs at a time.","Rerun after each edit. If the symptom disappears, restore and narrow the change."],
      ["Find useful review feedback","Compare a merged PR discussion with follow-up commits. Which comments led to testable changes?","Connect each review comment to a later edit.","Check for location, impact, examples and whether the request blocked merging."],
      ["Compare technical questions","Compare a well-answered question with a closed or poorly rated one. How did the wording affect responses?","Look for context, prior attempts and a clear question.","Rewrite the weaker question with a minimal example and a specific uncertainty."]
    ],[
      ["Configure quality checks","Add formatting, linting and pre-commit hooks to a practice project. Check automated edits with tests.","Run the tools separately first.","Introduce a formatting issue and an unused import. Confirm that the hook catches both."],
      ["Use coverage to add tests","Generate HTML coverage for a function. Add your own cases before evaluating an agent’s proposed tests.","Look for missing branches.","Temporarily change a return value and check whether the assertion fails."],
      ["Verify CI failure","Configure push-triggered checks, introduce a controlled mistake, then fix it and compare both runs.","Include formatting, linting and tests.","Find the first nonzero exit and verify the log matches your deliberate change."],
      ["Compare text and syntax","Compare grep with a syntax-aware check for Popen calls using shell=True in your own Python examples.","Include multiline and single-line calls.","Record expected results and explain false positives and missed matches."],
      ["Replace Markdown bullets","Change leading list hyphens to asterisks while preserving nested indentation and hyphens in prose and filenames.","Anchor the pattern at the start of each line.","Capture indentation, preview changes and check fenced code blocks separately."],
      ["Extract JSON fields","Compare regex extraction with a program that reads JSON from stdin and prints the name field.","Test escaped quotes and reordered properties.","Use json.load(sys.stdin) in Python and read the name key on the same inputs."]
    ]
  ].map(group=>group.map(([title,task,...hints])=>({title,task,hints}))),

  resources: [
    ["01-shell contains six events. Inspect the header, filter WARN entries and count them by task. Expect two for export and one for index.",
     "Use events.tsv offline to practice filtering, pipes and redirection. Remote downloads need a network connection.",
     ["Inspect the event table","Count by group",
      ["Exercises 3 and 14 · Paths with spaces","Compare *.txt with file?.txt. Pass paths from find to xargs and wc. One of the two script paths contains spaces."],
      ["Exercise 15 · Count lectures","The local page lists nine lectures. Pipe curl to grep and verify that your marker appears once per lecture."],
      ["Exercise 16 · Filter versions with jq","The six sample records include three versions above 6. Exclude the record equal to 6."],
      ["Exercise 17 · Reorder fields with awk","The fourth row tests the boundary at 100. Filter field two and swap fields one and three. Try comma-separated fields in cities.csv."],
      ["Exercise 18 · Analyze command history","Use ten sample entries to compare rankings for complete command lines and command names."]]],
    ["The 02-cli script prints its arguments and environment. Compare two words with and without quotes. With no arguments it returns a failure status.",
     "server connects to the guest itself for offline SSH, key login and file transfer. Other machines require a host and account. Online package indexes require a network.",
     ["Inspect quoting and temporary variables","Check the exit status","Log in to the practice account via SSH","Keep and resume a terminal session",
      ["Exit status · Catch intermittent failures","Reuse the state variable and counter file. One in four runs fails. Loop, capture both streams and inspect the failing iteration."]]],
    ["Copy the reading plan in 03-editor. Practice motions, changes and undo on nested lists and hyphenated names. Review the result with diff.",
     "Vim, vim-lsp and a Python language server are included. Graphical IDE features require that editor. AI completion needs a configured model.",
     ["Copy the practice file to a temporary directory","Open the copy in Vim","Compare edits",
      ["Vim · Fix FizzBuzz","Edit the starter in a new temporary directory. Save and run python3 fizzbuzz.py | diff -u fizzbuzz.expected -. Empty output means all 20 lines match."],
      ["Exercise 3 · Navigate a Python project","Wait for :LspStatus to report running. On scale_score try K, gd and Ctrl+O. Use :LspRename across files and :LspDocumentDiagnostics in diagnostics.py."],
      ["Vim and LSP guide","Practice modal editing, navigation, renaming and diagnostics. Press q to exit. pylsp, Jedi, Pyflakes and the Vim plugins are installed locally."]]],
    ["Inspect both cursors in the intentionally incorrect 04-debug/merge.py. Compile merge.c and compare the implementations with GDB. Use hotspot.py to time two counting algorithms and compare their results.",
     "Replay, hardware counters, CPU affinity and kernel probes depend on hardware, kernel settings and permissions. Verify hardware results on your Linux host. Use your browser’s Network panel locally.",
     ["Run the failing case","Step through the merge","Sort by cumulative time","Compile and inspect the first merge step","Trace file access"]],
    ["The 05-git script creates reading-log with two branches and preserves existing repositories. Inspect the graph and conflicting edits, merge detailed, resolve the file and commit.",
     "Upstream history and online reviews require access to the hosting service. Pushing or opening a PR also requires an authorized account.",
     ["Create the practice repository","Compare branches","Start the merge conflict exercise",
      ["Exercises 2, 4 and 5 · Explore course commits","The offline repository contains 25 commits for README.md and _config.yml. Use log, blame and show to trace the README author and collections: line. Filtering changes commit IDs."],
      ["Extension · Find the first change with bisect","In a separate copy, find the first commit containing collections:. Set the oldest and current revisions as endpoints. Compare with git log -S."]]],
    ["06-ship includes two source packages, two universal wheels and a uv lockfile. Install from the local wheelhouse. Try the Linux/386 image, a shared volume and a Python counter backed by Redis.",
     "Attach the optional tools disk before boot for Go, Rust, Cargo, Docker Engine and Compose. The containers directory includes an offline image. redis-demo runs natively offline. Its container version needs base images. Online publishing and public DNS require appropriate services and accounts.",
     ["Package the CLI","Check the portable build","Install offline and verify LAB: Notes","Rebuild both wheels from source","Verify the lockfile and run the entry point with uv","Inspect the tiny image and two-service setup","Start Docker Engine with the tools disk attached","Import the offline image and start both services","Start Redis and Python in separate terminals"]],
    ["07-agent includes an export specification and three acceptance tests. Two fail initially. Run the Python MCP client and server to inspect version negotiation, tool discovery and a CSV row count.",
     "Model inference, AI completion and agent collaboration require a model or service. For a separate MCP client, run python3 with the absolute path to server.py.",
     ["Read acceptance criteria","Run acceptance tests","Run the local MCP client and server",
      ["Exercise 5 · Compare manual and agent edits","Use the same Markdown excerpt for both workflows. Replace list markers locally and compare the result with the agent’s edits."]]],
    ["Review the draft in 08-collab against the nearby implementation. Create minimal inputs for changed ordering and lost duplicates, then write reproducible steps.",
     "Public READMEs, issues, PRs and Q&A require network access. Use the draft and the chapter 5 repository for offline writing practice.",
     ["Read the draft report","Reproduce the missing duplicate",
      ["Exercise 2 · Review commit messages","Read two messages, then check the diffs with git show. Rewrite one to explain the problem, change and impact. Separate evidence from assumptions."]]],
    ["The empty-name case fails in 09-quality. Run ci.sh for Ruff, formatting, tests and branch coverage in htmlcov/index.html. Fix the case and install a local hook to compare when issues surface.",
     "Use 09-quality as the repository root for GitHub Actions. Hosted CI, badges and deployment require an authorized service. Local hooks use installed tools.",
     ["Run local quality checks","Run CI and generate coverage","Configure an offline pre-commit hook","Preview bullet changes",
      ["Exercise 6 · Change Markdown bullets","The excerpt has 28 list markers plus hyphens in words, dates and links. Compare the edit with ~/course/official-labs/code-quality-excerpt.md using diff."],
      ["Exercise 7 · Regex and JSON parsing","Compare text matching and parsing on three JSON records with plain names, escaped quotes and varying key order. Check literal quotes in the decoded names."]]]
  ]
};

// Bind the initial page labels once. Dynamic sections render from the same
// language preference without replacing the terminal or file input.
const pageLabels = {
  "课程目录":"Chapters","Missing Semester 学习工作台":"Missing Semester workspace","主要导航":"Navigation",
  "返回学习":"Back","课程总览":"Overview","课程官网":"Course site","课程章节":"Course chapters",
  "课程总进度":"Course progress","关闭目录":"Close chapters","章节内容":"Chapter content",
  "讲义":"Notes","练习题":"Quiz","资料":"Resources","终端":"Terminal","本章讲义已读进度":"Chapter reading progress",
  "本章目录":"Sections","上一节":"Back","标记本节已读并继续":"Mark this section as read and continue",
  "讲义宽度":"Reading pane width","终端练习":"Terminal practice","Linux 终端":"Linux terminal",
  "打开终端":"Open terminal","更多工具 · Go、Rust、Docker":"More tools · Go, Rust, Docker",
  "交互式 Linux 终端":"Interactive Linux terminal",
  "复制":"Copy","粘贴":"Paste","取消":"Cancel",
  "常用按键":"Shortcuts","返回 Vim 普通模式":"Return to Vim Normal mode",
  "补全命令或路径":"Complete a command or path","中断前台程序":"Interrupt the foreground process",
  "挂起前台作业":"Suspend the foreground job","tmux 前缀键":"tmux prefix",
  "依次发送 Ctrl+B 和 d":"Send Ctrl+B followed by d","分离 tmux":"Detach tmux",
  "保存会话":"Save session","将虚拟机和屏幕保存到此浏览器":"Save the VM and terminal screen in this browser",
  "离线":"Offline"
};
const localizePage=(()=>{
  const bindings=[];
  const nodes=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(nodes.nextNode()){
    const node=nodes.currentNode;
    if(node.parentElement.tagName==="SCRIPT")continue;
    const zh=node.data.trim();
    if(Object.hasOwn(pageLabels,zh)){
      const raw=node.data;
      bindings.push(en=>{node.data=en?raw.replace(zh,pageLabels[zh]):raw;});
    }
  }
  for(const el of document.querySelectorAll("[aria-label],[title]")){
    for(const attr of ["aria-label","title"]){
      const zh=el.getAttribute(attr);
      if(Object.hasOwn(pageLabels,zh))bindings.push(en=>el.setAttribute(attr,en?pageLabels[zh]:zh));
    }
  }
  return en=>bindings.forEach(apply=>apply(en));
})();
const terminalLabels={
  "选择上方练习或直接打开终端":"Choose a task or open the terminal",
  "浏览器未提供本地存储":"Local storage is unavailable",
  "Linux 启动失败，请查看上方内核输出":"Linux failed to start. See the kernel output above.",
  "终端已就绪":"Terminal ready",
  "正在准备本地 Linux 镜像…":"Preparing the local Linux image…",
  "正在载入练习文件…":"Loading exercise files…",
  "正在启动 Linux 内核…":"Starting the Linux kernel…",
  "无法定位内核启动参数":"Could not locate kernel boot parameters",
  "磁盘正忙，请稍后重试":"Disk busy. Try again shortly.",
  "请在终端就绪后重试":"Try again when the terminal is ready.",
  "正在读取已保存的 Linux 会话…":"Reading the saved Linux session…",
  "正在恢复会话…":"Restoring session…",
  "正在启动 JSLinux，稍候即可输入…":"Starting JSLinux…",
  "已恢复会话，请回到 Bash 后再进入练习":"Session restored. Return to Bash before starting a task.",
  "先回到空白 Bash 提示符，再载入示例":"Return to an empty Bash prompt to load an example.",
  "正在保存虚拟机内存与终端屏幕…":"Saving the VM and terminal screen…"
};

