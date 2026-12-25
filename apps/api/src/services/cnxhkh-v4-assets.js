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
  let base64;
  try {
    base64 = fs.readFileSync(PACKAGE_PATH, 'utf8').replace(/\\s+/g, '');
  } catch {
    fail('CNXHKH_V4_PACKAGE_MISSING');
  }

  if (!base64 || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(base64)) {
    fail('CNXHKH_V4_PACKAGE_INVALID_BASE64');
  }

  const archive = Buffer.from(base64, 'base64');
  if (!archive.length || archive.toString('base64') !== base64) {
    fail('CNXHKH_V4_PACKAGE_INVALID_BASE64');
  }

  const eocdSignature = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
  const eocdOffset = archive.lastIndexOf(eocdSignature);
  if (eocdOffset < 0 || eocdOffset + 22 > archive.length) fail('CNXHKH_V4_PACKAGE_INVALID_ZIP');

  const diskNumber = archive.readUInt16LE(eocdOffset + 4);
  const centralDirectoryDisk = archive.readUInt16LE(eocdOffset + 6);
  const diskEntries = archive.readUInt16LE(eocdOffset + 8);
  const totalEntries = archive.readUInt16LE(eocdOffset + 10);
  const centralDirectorySize = archive.readUInt32LE(eocdOffset + 12);
  const centralDirectoryOffset = archive.readUInt32LE(eocdOffset + 16);
  const commentLength = archive.readUInt16LE(eocdOffset + 20);

  if (diskNumber !== 0 || centralDirectoryDisk !== 0 || diskEntries !== totalEntries ||
      totalEntries === 0xffff || centralDirectoryOffset === 0xffffffff ||
      centralDirectoryOffset + centralDirectorySize > eocdOffset ||
      eocdOffset + 22 + commentLength !== archive.length) {
    fail('CNXHKH_V4_PACKAGE_UNSUPPORTED_ZIP');
  }

  const assets = Object.create(null);
  let cursor = centralDirectoryOffset;
  const centralSignature = 0x02014b50;
  const localSignature = 0x04034b50;

  for (let index = 0; index < totalEntries; index++) {
    if (cursor + 46 > centralDirectoryOffset + centralDirectorySize ||
        archive.readUInt32LE(cursor) !== centralSignature) {
      fail('CNXHKH_V4_PACKAGE_INVALID_DIRECTORY');
    }

    const flags = archive.readUInt16LE(cursor + 8);
    const method = archive.readUInt16LE(cursor + 10);
    const expectedCrc = archive.readUInt32LE(cursor + 16);
    const compressedSize = archive.readUInt32LE(cursor + 20);
    const uncompressedSize = archive.readUInt32LE(cursor + 24);
    const nameLength = archive.readUInt16LE(cursor + 28);
    const extraLength = archive.readUInt16LE(cursor + 30);
    const entryCommentLength = archive.readUInt16LE(cursor + 32);
    const localOffset = archive.readUInt32LE(cursor + 42);
    const nameStart = cursor + 46;
    const nextEntry = nameStart + nameLength + extraLength + entryCommentLength;

    if (nextEntry > centralDirectoryOffset + centralDirectorySize) fail('CNXHKH_V4_PACKAGE_INVALID_DIRECTORY');
    const entryName = archive.toString('utf8', nameStart, nameStart + nameLength);
    cursor = nextEntry;

    if (entryName === ROOT) continue;
    if (!entryName.startsWith(ROOT) || entryName.includes('\\') || entryName.split('/').includes('..')) {
      fail('CNXHKH_V4_PACKAGE_UNEXPECTED_PATH');
    }

    const assetName = entryName.slice(ROOT.length);
    if (!Object.hasOwn(EXPECTED_SHA256, assetName)) fail('CNXHKH_V4_PACKAGE_UNEXPECTED_FILE');
    if (Object.hasOwn(assets, assetName)) fail('CNXHKH_V4_PACKAGE_DUPLICATE_FILE');
    if ((flags & 0x0001) !== 0 || (flags & 0x0040) !== 0) fail('CNXHKH_V4_PACKAGE_ENCRYPTED');
    if (method !== 0 && method !== 8) fail('CNXHKH_V4_PACKAGE_COMPRESSION_UNSUPPORTED');
    if (localOffset + 30 > archive.length || archive.readUInt32LE(localOffset) !== localSignature) {
      fail('CNXHKH_V4_PACKAGE_INVALID_LOCAL_HEADER');
    }

    const localNameLength = archive.readUInt16LE(localOffset + 26);
    const localExtraLength = archive.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > archive.length) fail('CNXHKH_V4_PACKAGE_TRUNCATED');

    const compressed = archive.subarray(dataStart, dataEnd);
    let content;
    try {
      content = method === 0 ? Buffer.from(compressed) : inflateRawSync(compressed);
    } catch {
      fail('CNXHKH_V4_PACKAGE_DECOMPRESSION_FAILED');
    }

    if (content.length !== uncompressedSize || crc32(content) !== expectedCrc) {
      fail('CNXHKH_V4_PACKAGE_CHECKSUM_FAILED');
    }
    if (sha256(content) !== EXPECTED_SHA256[assetName]) {
      fail('CNXHKH_V4_ASSET_SHA256_MISMATCH');
    }
    assets[assetName] = content;
  }

  if (cursor !== centralDirectoryOffset + centralDirectorySize ||
      !assets['index.html'] || !assets['questions.js']) {
    fail('CNXHKH_V4_PACKAGE_INCOMPLETE');
  }
  return assets;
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
