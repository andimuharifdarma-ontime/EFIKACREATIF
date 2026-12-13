#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="${1:-src}"
WARN_LIMIT="${WARN_LIMIT:-220}"
FAIL_LIMIT="${FAIL_LIMIT:-300}"

if [ ! -d "$TARGET_DIR" ]; then
  echo "Directory '$TARGET_DIR' not found. Pass a valid source directory (e.g., src or app)."
  exit 0
fi

fail_count=0
warn_count=0

echo "=== Modular Refactor Guard: File Size Audit ($TARGET_DIR) ==="
echo "Thresholds: WARN > ${WARN_LIMIT} lines | FAIL > ${FAIL_LIMIT} lines"
echo ""

while IFS= read -r line; do
  lines=$(echo "$line" | awk '{print $1}')
  file=$(echo "$line" | awk '{$1=""; sub(/^ /, ""); print}')

  if [ "$lines" -gt "$FAIL_LIMIT" ]; then
    printf "[FAIL] %5d lines  %s\n" "$lines" "$file"
    fail_count=$((fail_count + 1))
  elif [ "$lines" -gt "$WARN_LIMIT" ]; then
    printf "[WARN] %5d lines  %s\n" "$lines" "$file"
    warn_count=$((warn_count + 1))
  fi
done < <(
  find "$TARGET_DIR" \
    -type f \
    \( -name "*.ts" -o -name "*.tsx" -o -name "*.js" -o -name "*.jsx" -o -name "*.vue" -o -name "*.svelte" -o -name "*.py" -o -name "*.php" -o -name "*.dart" -o -name "*.go" \) \
    ! -path "*/node_modules/*" \
    ! -path "*/.next/*" \
    ! -path "*/dist/*" \
    ! -path "*/build/*" \
    ! -name "*.d.ts" \
    ! -name "*.min.js" \
    -exec wc -l {} + 2>/dev/null | grep -v ' total$' | sort -rn
)

echo ""
echo "Summary: ${fail_count} FAIL (>${FAIL_LIMIT} lines), ${warn_count} WARN (>${WARN_LIMIT} lines)"

if [ "$fail_count" -gt 0 ]; then
  echo "Action required: Refactor FAIL files into smaller modular components/hooks/services."
  exit 1
fi

echo "All checked source files are within the ${FAIL_LIMIT}-line modular limit."
