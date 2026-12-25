#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${MONGO_RESTORE_URI:?Set MONGO_RESTORE_URI to a non-production restore target}"
: "${BACKUP_ARCHIVE:?Set BACKUP_ARCHIVE to the compressed mongodump archive}"
SOURCE_DB_NAME="${MONGO_BACKUP_DB:-hanhtrinhmoi_prod}"
RESTORE_DB_NAME="${RESTORE_DB_NAME:-restore_validation_$(date -u +%Y%m%dT%H%M%SZ)}"

command -v mongorestore >/dev/null 2>&1 || { echo "mongorestore is required (MongoDB Database Tools)." >&2; exit 127; }
command -v mongosh >/dev/null 2>&1 || { echo "mongosh is required to validate restored collections." >&2; exit 127; }
[[ -f "$BACKUP_ARCHIVE" ]] || { echo "Backup archive not found." >&2; exit 2; }
[[ "$SOURCE_DB_NAME" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "Invalid source database name." >&2; exit 2; }
[[ "$RESTORE_DB_NAME" =~ ^restore_validation_[A-Za-z0-9_-]+$ ]] || { echo "Restore target must start with restore_validation_." >&2; exit 2; }
[[ "$RESTORE_DB_NAME" != "$SOURCE_DB_NAME" ]] || { echo "Source and restore database names must differ." >&2; exit 2; }

if [[ -f "$BACKUP_ARCHIVE.sha256" ]]; then
  (cd "$(dirname "$BACKUP_ARCHIVE")" && sha256sum -c "$(basename "$BACKUP_ARCHIVE").sha256")
fi

echo "Restoring '$SOURCE_DB_NAME' into isolated database '$RESTORE_DB_NAME'."
echo "No --drop flag is used; an existing target collection will not be intentionally replaced."
mongorestore --uri="$MONGO_RESTORE_URI" --archive="$BACKUP_ARCHIVE" --gzip \
  --nsFrom="${SOURCE_DB_NAME}.*" --nsTo="${RESTORE_DB_NAME}.*" --stopOnError

echo "Checking restored collection names and document counts."
mongosh "$MONGO_RESTORE_URI" --quiet --eval "
const restored = db.getSiblingDB('$RESTORE_DB_NAME');
const names = restored.getCollectionNames().sort();
if (names.length === 0) {
  print('[]');
  quit(3);
}
const result = names.map((name) => ({
  collection: name,
  documents: restored.getCollection(name).countDocuments({})
}));
print(EJSON.stringify(result));
"
echo "Restore validation command completed. Review the collection counts above before declaring disaster-recovery readiness."
echo "Keep this validation database until the recovery evidence has been reviewed; remove it only through an approved cleanup step."
