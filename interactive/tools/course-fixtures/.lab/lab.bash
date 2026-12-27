# Interactive exercises use ordinary files, environment variables and Git repositories.
# The OSC messages report results to the web page, while Bash owns the actual session.
_lab_signal() { printf '\033]775;%s\a' "$1"; }

_lab_matches() {
    [[ -f "$LAB_WORK/$1" ]] && [[ "$(<"$LAB_WORK/$1")" == "$2" ]]
}

_lab_passes() {
    case "$LAB_TASK" in
        1.1) [[ "$LAB_LAST" =~ ^[[:space:]]*(command[[:space:]]+)?pwd([[:space:]]|$) && "$PWD" == "$LAB_WORK" ]] ;;
        1.2) _lab_matches notes/first.txt 'hello shell' ;;
        2.1) [[ "$EDITOR" == vim && "$(printenv EDITOR)" == vim ]] ;;
        2.2) _lab_matches unique.txt $'git\nmake\nvim' ;;
        2.3) _lab_matches remote.txt lab && [[ "$LAB_COMMANDS" == *"ssh "* ]] ;;
        2.4) tmux has-session -t '=workshop' 2>/dev/null &&
             [[ "$(tmux list-panes -t '=workshop' | wc -l)" -ge 2 && "$LAB_COMMANDS" == *"tmux attach"* ]] ;;
        3.1) _lab_matches title.txt 'Ready notes' ;;
        3.2) _lab_matches todo.txt '2:    # TODO: handle empty values' ;;
        4.1) _lab_matches errors.log $'ERROR config missing\nERROR invalid port' ;;
        4.2) _lab_matches hotspot.txt '81 parse' ;;
        5.1) [[ "$(git -C "$LAB_WORK" diff --cached --name-only)" == README.md ]] ;;
        5.2) [[ "$(git -C "$LAB_WORK" show HEAD:guide.txt 2>/dev/null)" == 'Use the course terminal.' ]] ;;
        6.1) _lab_matches dist/guide.txt 'Missing Semester field guide' && [[ "$LAB_COMMANDS" == *make* ]] ;;
        6.2) _lab_matches release.txt 'course-tools==2.4.1' ;;
        7.1) [[ "$LAB_COMMANDS" == *"cat "*"AGENTS.md"* ]] ;;
        7.2) _lab_matches answer.txt 42 && [[ "$LAB_COMMANDS" == *"make check"* ]] ;;
        8.1) [[ "$LAB_COMMANDS" == *"cat "*"CONTRIBUTING.md"* ]] ;;
        8.2) _lab_matches report.txt $'Version: 2.1\nSteps: open an empty list\nExpected: 0 items\nActual: blank page' ;;
        9.1) _lab_matches failures.txt 'FAIL unit-empty' ;;
        9.2) _lab_matches actual.txt 'All checks passed' && [[ "$LAB_COMMANDS" == *"make test"* ]] ;;
        *) return 1 ;;
    esac
}

_lab_grade() {
    if [[ -n "$LAB_TASK" ]] && _lab_passes; then
        if [[ "$LAB_GRADED" != yes ]]; then
            printf '[lab %s] Passed.\n' "$LAB_TASK"
            _lab_signal "PASS;$LAB_TASK"
            LAB_GRADED=yes
        fi
        return 0
    fi
    return 1
}

lab() {
    if [[ "$1" == check ]]; then
        _lab_grade || printf 'The result is not ready yet. Use the task hints on the page.\n'
        return
    fi
    if [[ ! "$1" =~ ^[1-9]\.[1-9]$ || ! -d "$HOME/course/.lab/templates/$1" ]]; then
        printf 'Usage: lab CHAPTER.TASK, lab CHAPTER.TASK new, or lab check\n'
        return 2
    fi
    local work="$HOME/practice/$1"
    mkdir -p "$HOME/practice"
    if [[ "$2" == new ]]; then
        work=$(mktemp -d "$HOME/practice/$1-again-XXXXXX") || return
    fi
    if [[ ! -f "$work/.description" ]]; then
        mkdir -p "$work" && cp -a "$HOME/course/.lab/templates/$1/." "$work/" || return
        case "$1" in 5.*) git -C "$work" init -q ;; esac
    fi
    cd "$work" || return
    LAB_WORK=$PWD LAB_TASK=$1 LAB_GRADED=no LAB_LAST='' LAB_COMMANDS=''
    [[ "$1" != 2.1 ]] || unset EDITOR
    printf '[lab %s] %s\n' "$1" "$PWD"
    # The web task panel displays the instructions in the selected language.
    _lab_signal "TASK;$LAB_TASK"
}

_lab_prompt() {
    local status=$?
    if [[ -n "$LAB_TASK" && $status == 0 ]]; then
        local entry
        entry=$(HISTTIMEFORMAT= builtin history 1)
        if [[ "$entry" =~ ^[[:space:]]*[0-9]+[[:space:]]+(.*)$ ]]; then
            local last=${BASH_REMATCH[1]}
            if [[ "$last" != lab* ]]; then
                LAB_LAST=$last
                LAB_COMMANDS=${LAB_COMMANDS:0:4000}$'\n'$last
                _lab_grade
            fi
        fi
    fi
    _lab_signal PROMPT
    return "$status"
}
PROMPT_COMMAND=_lab_prompt
