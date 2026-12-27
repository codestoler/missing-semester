## [Missing Semester 2026 · 中英文交互学习站](https://codestoler.github.io/missing-semester/)

[打开课程](https://codestoler.github.io/missing-semester/) · [本地运行与部署](interactive/README.md) · [英文原版](https://missing.csail.mit.edu/2026/)

此 fork 提供中英文讲义、分步提示和可离线运行的 JSLinux 终端。课程转载及改编沿用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)。源码位于 [interactive/](interactive/)，master 分支保留上游原版。

This unofficial bilingual edition adds exercises, hints and an offline Linux terminal. Course materials are adapted from [The Missing Semester of Your CS Education](https://missing.csail.mit.edu/2026/) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).

---

# The Missing Semester of Your CS Education

[![Build Status](https://github.com/missing-semester/missing-semester/actions/workflows/build.yml/badge.svg)](https://github.com/missing-semester/missing-semester/actions/workflows/build.yml) [![Links Status](https://github.com/missing-semester/missing-semester/actions/workflows/links.yml/badge.svg)](https://github.com/missing-semester/missing-semester/actions/workflows/links.yml)

Website for [The Missing Semester of Your CS Education](https://missing.csail.mit.edu/)!

Contributions are most welcome! If you have edits or new content to add, please
open an issue or submit a pull request.

## Development

To build and view the site locally, run:

```bash
bundle exec jekyll serve -w
```

If you'd prefer to develop the site in a Docker container (e.g., to avoid
having to install Ruby and dependencies on your host machine), run:

```bash
docker compose up --build
```

Then, navigate to <http://localhost:4000> on your host machine to view the
website. Jekyll will rebuild the website as you make changes to files.

## License

All content in this course, including the website source code, lecture notes, exercises, and lecture videos, is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See [here](https://missing.csail.mit.edu/license) for more information on contributions or translations.
