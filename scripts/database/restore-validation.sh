#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${MONGO_URI:?Set MONGO_URI to the production source URI for cluster identity comparison}"
: "${MONGO_RESTORE_URI:?Set MONGO_RESTORE_URI to a separate non-production restore cluster}"
: "${BACKUP_ARCHIVE:?Set BACKUP_ARCHIVE to the encrypted .archive.gz.age file}"
: "${BACKUP_AGE_IDENTITY:?Set BACKUP_AGE_IDENTITY to a protected age identity file path}"
: "${RESTORE_TARGET_CONFIRMATION:?Set the explicit restore safety confirmation}"
[[ "$RESTORE_TARGET_CONFIRMATION" == "I_UNDERSTAND_THIS_IS_NOT_PRODUCTION" ]] || {
  echo "Restore safety confirmation missing or invalid." >&2
  exit 2
}

SOURCE_DB_NAME="${MONGO_BACKUP_DB:-hanhtrinhmoi_prod}"
RESTORE_DB_NAME="${RESTORE_DB_NAME:-restore_validation_$(date -u +%Y%m%dT%H%M%SZ)}"

command -v mongorestore >/dev/null 2>&1 || { echo "mongorestore is required (MongoDB Database Tools)." >&2; exit 127; }
command -v mongosh >/dev/null 2>&1 || { echo "mongosh is required to validate restored collections." >&2; exit 127; }
command -v age >/dev/null 2>&1 || { echo "age is required to decrypt the backup." >&2; exit 127; }
[[ -f "$BACKUP_ARCHIVE" ]] || { echo "Backup archive not found." >&2; exit 2; }
[[ -f "$BACKUP_AGE_IDENTITY" && -r "$BACKUP_AGE_IDENTITY" ]] || { echo "Age identity file is not readable." >&2; exit 2; }
[[ "$SOURCE_DB_NAME" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "Invalid source database name." >&2; exit 2; }
[[ "$RESTORE_DB_NAME" =~ ^restore_validation_[A-Za-z0-9_-]+$ ]] || { echo "Restore target must start with restore_validation_." >&2; exit 2; }
[[ "$RESTORE_DB_NAME" != "$SOURCE_DB_NAME" ]] || { echo "Source and restore database names must differ." >&2; exit 2; }
[[ -f "$BACKUP_ARCHIVE.sha256" ]] || { echo "Required SHA-256 checksum file not found." >&2; exit 2; }

(cd "$(dirname "$BACKUP_ARCHIVE")" && sha256sum -c "$(basename "$BACKUP_ARCHIVE").sha256")

# Compare the actual replica-set identity returned by MongoDB rather than
# comparing URI strings (SRV and standard URIs may address the same cluster).
SOURCE_IDENTITY="$(mongosh "$MONGO_URI" --quiet --eval "const r=db.adminCommand({hello:1}); print([r.setName,(r.hosts||[]).slice().sort().join(',')].join('|'))")"
TARGET_IDENTITY="$(mongosh "$MONGO_RESTORE_URI" --quiet --eval "const r=db.adminCommand({hello:1}); print([r.setName,(r.hosts||[]).slice().sort().join(',')].join('|'))")"
[[ -n "$SOURCE_IDENTITY" && -n "$TARGET_IDENTITY" ]] || { echo "Could not verify source and restore cluster identities." >&2; exit 2; }
[[ "$SOURCE_IDENTITY" != "$TARGET_IDENTITY" ]] || { echo "Restore target resolves to the production source cluster; refusing to continue." >&2; exit 2; }

EXISTING_COLLECTIONS="$(mongosh "$MONGO_RESTORE_URI" --quiet --eval "db.getSiblingDB('$RESTORE_DB_NAME').getCollectionNames().length")"
[[ "$EXISTING_COLLECTIONS" == "0" ]] || { echo "Restore target database is not empty; refusing to merge backup data into existing collections." >&2; exit 2; }

TMP_ARCHIVE="$(mktemp "${TMPDIR:-/tmp}/htm-restore-XXXXXX.archive.gz")"
chmod 600 "$TMP_ARCHIVE"
trap 'rm -f "$TMP_ARCHIVE"' EXIT
age --decrypt --identity "$BACKUP_AGE_IDENTITY" --output "$TMP_ARCHIVE" "$BACKUP_ARCHIVE"

echo "Restoring '$SOURCE_DB_NAME' into isolated database '$RESTORE_DB_NAME' on a separately verified cluster."
mongorestore --uri="$MONGO_RESTORE_URI" --archive="$TMP_ARCHIVE" --gzip \
  --nsFrom="${SOURCE_DB_NAME}.*" --nsTo="${RESTORE_DB_NAME}.*" --stopOnError

echo "Checking restored collection names, document counts and index counts."
mongosh "$MONGO_RESTORE_URI" --quiet --eval "
const restored = db.getSiblingDB('$RESTORE_DB_NAME');
const names = restored.getCollectionNames().sort();
if (names.length === 0) {
  print('[]');
  quit(3);
}
const result = names.map((name) => ({
  collection: name,
  documents: restored.getCollection(name).countDocuments({}),
  indexes: restored.getCollection(name).getIndexes().length
}));
print(EJSON.stringify(result));
"
echo "Restore validation command completed. Compare inventory/counts and index counts with the backup evidence before declaring recovery readiness."
echo "Keep this validation database until evidence has been reviewed. Remove it only through an approved cleanup step."
