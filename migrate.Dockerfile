FROM node:20

RUN corepack enable
RUN corepack prepare pnpm@10.20.0 --activate

COPY --chown=node:node . .

ENV NODE_ENV development

RUN pnpm install

CMD [ "sh", "migrate.sh" ]
