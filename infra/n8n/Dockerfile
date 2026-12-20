FROM docker.n8n.io/n8nio/n8n:3.6.8

COPY --chown=node:node database-config.js entrypoint.js /opt/htm-n8n/

ENV PORT=10000
ENV N8N_PORT=10000

EXPOSE 10000

ENTRYPOINT ["node", "/opt/htm-n8n/entrypoint.js"]
