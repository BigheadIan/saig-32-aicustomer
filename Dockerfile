FROM node:24-alpine
WORKDIR /preview
COPY --chown=node:node start.mjs ./
COPY --chown=node:node demo ./demo
COPY --chown=node:node admin/public/bagong.html admin/public/bagong-theme.* admin/public/bagong-service.* admin/public/bagong-topics.js ./admin/public/
COPY --chown=node:node backend/data/bagong32.json ./backend/data/
COPY --chown=node:node backend/src/services/bagongRequests.mjs ./backend/src/services/
COPY --chown=node:node backend/preview-store.mjs ./backend/
RUN mkdir -p /preview/.local && chown node:node /preview/.local
USER node
EXPOSE 3200
CMD ["node", "start.mjs", "--container"]
