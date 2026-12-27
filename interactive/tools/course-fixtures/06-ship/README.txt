To build a self-contained Python application with standard-library tools:

    python3 -m zipapp app -o reading-label.pyz
    BOOK_PREFIX=LAB python3 reading-label.pyz Notes

Expected output: LAB: Notes

To practice wheel packaging on a machine with Python, pip, setuptools>=61
and wheel already installed, start here:

    sh build-wheels.sh
    sh install-wheels.sh built-wheels

The label command depends on reading-tags-workshop from ./dependency.
wheelhouse/ contains the two ready-built wheels. To install these in
a fresh virtual environment without building first, run:

    sh install-wheels.sh

To inspect and use the supplied dependency lock with uv:

    cd locked
    uv tree --locked --offline
    uv sync --locked --offline --no-python-downloads
    uv run --locked --offline reading-label Notes

Use the original wheels in wheelhouse/ for the checked-in lock.
Rebuilding into built-wheels/ keeps the reference artifacts unchanged.
containers/ includes an offline minimal image and a Compose volume lab.
redis-demo/ includes a Python HTTP service and Redis Compose example.

The archive and the wheel expose the same example behavior. A .pyz is
invoked by Python; a wheel installs an entry point into the environment.
