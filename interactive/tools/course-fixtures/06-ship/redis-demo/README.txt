Use two terminals (or tmux panes) for the native Linux exercise.

  Terminal 1: redis-server --bind 127.0.0.1 --save "" --appendonly no
  Terminal 2: python3 service.py
  Terminal 3: curl http://127.0.0.1:8080/

Repeat the request to see the counter increase. Ctrl-C stops each
foreground service. The program uses the Python standard library and
the Redis wire protocol, so no client package download is needed.

For Compose, the counter service is resolved by its service name.
With Docker Engine, Compose and the two base images already available:

    docker compose config
    docker compose up --build

Base images: python:3.12-alpine and redis:7-alpine. Only the separate
containers/ exercise has its complete root filesystem bundled.
