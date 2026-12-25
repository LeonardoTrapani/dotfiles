FROM node:26-slim
RUN apt-get update && apt-get install -y --no-install-recommends git jq ripgrep python3 procps curl ca-certificates less && rm -rf /var/lib/apt/lists/*
ARG CLAUDE_VERSION=2.1.357
RUN npm install -g @anthropic-ai/claude-code@${CLAUDE_VERSION}
RUN printf '#!/bin/sh\nexec "$@"\n' > /usr/local/bin/heavy && chmod +x /usr/local/bin/heavy
COPY ssh /usr/bin/ssh
RUN userdel -r node 2>/dev/null; useradd -m -u 1001 -s /bin/bash leo && mkdir -p /out /home/leo/dotfiles && chown leo /out /home/leo/dotfiles
USER leo
ENV CLAUDE_CONFIG_DIR=/home/leo/.claude-b PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin DISABLE_AUTOUPDATER=1
RUN git config --global user.name "Leonardo Trapani" && git config --global user.email leo@example.invalid && git config --global init.defaultBranch main && git config --global url."git@github.com:".insteadOf https://github.com/
WORKDIR /home/leo
