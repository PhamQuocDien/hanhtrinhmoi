#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

: "${MONGO_URI:?Set MONGO_URI in the shell environment; never place it in this script or command history}"
: "${BACKUP_AGE_RECIPIENT:?Set BACKUP_AGE_RECIPIENT to an approved age public recipient}"
DB_NAME="${MONGO_BACKUP_DB:-hanhtrinhmoi_prod}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"

command -v mongodump >/dev/null 2>&1 || { echo "mongodump is required (MongoDB Database Tools)." >&2; exit 127; }
command -v age >/dev/null 2>&1 || { echo "age is required to encrypt backups before they leave this machine." >&2; exit 127; }
[[ "$DB_NAME" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "Invalid database name." >&2; exit 2; }

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
ARCHIVE="$BACKUP_DIR/${DB_NAME}-${STAMP}.archive.gz.age"
TMP_ARCHIVE="$(mktemp "$BACKUP_DIR/.${DB_NAME}-${STAMP}.XXXXXX.archive.gz")"
trap 'rm -f "$TMP_ARCHIVE"' EXIT

echo "Starting compressed backup for database '$DB_NAME'."
mongodump --uri="$MONGO_URI" --db="$DB_NAME" --archive="$TMP_ARCHIVE" --gzip

age --recipient "$BACKUP_AGE_RECIPIENT" --output "$ARCHIVE" "$TMP_ARCHIVE"
chmod 600 "$ARCHIVE"
sha256sum "$ARCHIVE" > "$ARCHIVE.sha256"
chmod 600 "$ARCHIVE.sha256"

SIZE="$(wc -c < "$ARCHIVE" | tr -d ' ')"
HASH="$(awk '{print $1}' "$ARCHIVE.sha256")"
echo "Encrypted backup created: $ARCHIVE"
echo "Size bytes: $SIZE"
echo "SHA-256: $HASH"
echo "Copy the encrypted archive and checksum to an approved offsite location."
