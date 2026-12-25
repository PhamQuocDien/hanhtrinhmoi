const fsV4 = require('node:fs');
const pathV4 = require('node:path');
const zlibV4 = require('node:zlib');
const cryptoV4 = require('node:crypto');
const PACKAGE_DIR_V4 = pathV4.resolve(__dirname, '../../assets/cnxhkh-v4-brotli');
let archiveCacheV4 = null;
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { inflateRawSync } = require('node:zlib');

const PACKAGE_PATH = path.resolve(__dirname, '../../assets/cnxhkh-v4-package.b64');
const ROOT = 'CNXHKH_UTE_Offline_V4/';
const EXPECTED_SHA256 = Object.freeze({
  'index.html': '163dcbe4d0af6a4c49e7231540a089e4a9828287295a67d40b67ba5c4235a1b1',
  'questions.js': '1fdcecbf9c6e10cbb189cc4dc30a6bcf2e0e295fde07cc21e19443065797531f'
});

let cachedAssets = null;

function fail(code) {
  const error = new Error(code);
  error.code = code;
  throw error;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function readArchive() {
  if (archiveCacheV4) return archiveCacheV4;
  try {
    const names = fsV4.readdirSync(PACKAGE_DIR_V4)
      .filter((name) => /^part-\\d+\\.b64$/.test(name))
      .sort();
    if (!names.length) throw new Error('missing V4 transport parts');
    const encoded = names.map((name) => fsV4.readFileSync(pathV4.join(PACKAGE_DIR_V4, name), 'utf8').trim()).join('');
    if (!encoded || !/^[A-Za-z0-9+/=]+$/.test(encoded)) throw new Error('invalid V4 base64');
    const packed = Buffer.from(encoded, 'base64');
    const raw = zlibV4.brotliDecompressSync(packed);
    if (raw.length < 8) throw new Error('short V4 payload');
    const indexLength = raw.readUInt32BE(0);
    const questionsLength = raw.readUInt32BE(4);
    if (indexLength <= 0 || questionsLength <= 0 || raw.length !== 8 + indexLength + questionsLength) {
      throw new Error('invalid V4 payload lengths');
    }
    const indexHtml = raw.subarray(8, 8 + indexLength);
    const questionsJs = raw.subarray(8 + indexLength);
    const indexSha = cryptoV4.createHash('sha256').update(indexHtml).digest('hex');
    const questionsSha = cryptoV4.createHash('sha256').update(questionsJs).digest('hex');
    if (indexSha !== '163dcbe4d0af6a4c49e7231540a089e4a9828287295a67d40b67ba5c4235a1b1' ||
        questionsSha !== '1fdcecbf9c6e10cbb189cc4dc30a6bcf2e0e295fde07cc21e19443065797531f') {
      throw new Error('V4 SHA-256 mismatch');
    }
    archiveCacheV4 = new Map([
      ['index.html', Buffer.from(indexHtml)],
      ['questions.js', Buffer.from(questionsJs)],
    ]);
    return archiveCacheV4;
  } catch (error) {
    const failure = new Error('CNXHKH_V4_PACKAGE_INVALID_ZIP');
    failure.code = 'CNXHKH_V4_PACKAGE_INVALID_ZIP';
    failure.cause = error;
    throw failure;
  }
}
function getCnxhkhV4Asset(assetName) {
  if (!Object.hasOwn(EXPECTED_SHA256, assetName)) return null;
  if (!cachedAssets) cachedAssets = readArchive();
  return Buffer.from(cachedAssets[assetName]);
}

function getCnxhkhV4Status() {
  const index = getCnxhkhV4Asset('index.html');
  const questions = getCnxhkhV4Asset('questions.js');
  return {
    available: true,
    source: 'CNXHKH UTE Offline V4',
    verified: true,
    assets: {
      'index.html': { bytes: index.length, sha256: sha256(index) },
      'questions.js': { bytes: questions.length, sha256: sha256(questions) }
    }
  };
}

module.exports = { getCnxhkhV4Asset, getCnxhkhV4Status, EXPECTED_SHA256 };
