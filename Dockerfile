FROM node:22-alpine

WORKDIR /workspace

COPY . /workspace

ENTRYPOINT ["node", "scripts/validate-skills.mjs"]
