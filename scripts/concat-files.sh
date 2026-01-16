#!/bin/bash

# concat-files.sh
# Concatenates files matching a glob pattern with newlines between them

set -e

# Check if correct number of arguments provided
if [ "$#" -ne 2 ]; then
    echo "Usage: $0 <glob_pattern> <output_file>"
    echo "Example: $0 'output/book/*.md' output/book/full-book.md"
    exit 1
fi

GLOB_PATTERN="$1"
OUTPUT_FILE="$2"

# Check if any files match the pattern
shopt -s nullglob
files=($GLOB_PATTERN)
shopt -u nullglob

if [ ${#files[@]} -eq 0 ]; then
    echo "Error: No files match pattern: $GLOB_PATTERN"
    exit 1
fi

echo "Found ${#files[@]} files matching pattern: $GLOB_PATTERN"

# Create output directory if it doesn't exist
OUTPUT_DIR=$(dirname "$OUTPUT_FILE")
mkdir -p "$OUTPUT_DIR"

# Clear output file or create it
> "$OUTPUT_FILE"

# Concatenate files with newlines between them
for file in "${files[@]}"; do
    # Skip the output file if it's in the input list
    if [ "$file" = "$OUTPUT_FILE" ]; then
        echo "Skipping: $file (output file)"
        continue
    fi
    echo "Adding: $file"
    cat "$file" >> "$OUTPUT_FILE"
    echo "" >> "$OUTPUT_FILE"  # Add first newline
    echo "" >> "$OUTPUT_FILE"  # Add second newline
done

echo "Successfully concatenated ${#files[@]} files to: $OUTPUT_FILE"
