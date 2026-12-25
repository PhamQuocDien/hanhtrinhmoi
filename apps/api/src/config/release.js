'use strict';

const packageMetadata = require('../../../../package.json');

const rawCommit = process.env.RENDER_GIT_COMMIT || process.env.GITHUB_SHA || '';
const commit = /^[a-f0-9]{7,40}$/i.test(rawCommit) ? rawCommit.slice(0, 12) : null;

module.exports = Object.freeze({
  version: packageMetadata.version,
  commit
});
