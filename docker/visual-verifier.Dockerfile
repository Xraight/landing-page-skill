FROM mcr.microsoft.com/playwright:v1.52.0-noble

WORKDIR /opt/verifier
RUN npm init -y > /dev/null 2>&1 && npm install --no-audit --no-fund playwright-core@1.52.0

ENV NODE_PATH=/opt/verifier/node_modules
WORKDIR /workspace

ENTRYPOINT ["node", "scripts/verify-visual.mjs"]
