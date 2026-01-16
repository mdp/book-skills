#!/bin/bash

# md2epub - Convert markdown files to epub using pandoc
# Usage: md2epub [OPTIONS] <markdown_files...>

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default values
TITLE=""
AUTHOR=""
OUTPUT=""
COVER=""
METADATA_FILE=""

# Function to display usage
usage() {
    cat << EOF
Usage: md2epub [OPTIONS] <markdown_files...>

Build an epub file from markdown files using pandoc.

OPTIONS:
    -t, --title TITLE       Book title (required)
    -a, --author AUTHOR     Book author (required)
    -o, --output FILE       Output epub filename (default: book.epub)
    -c, --cover IMAGE       Cover image file
    -m, --metadata FILE     Metadata JSON file
    -h, --help             Show this help message

EXAMPLES:
    md2epub -t "My Book" -a "John Doe" chapter*.md
    md2epub -t "My Book" -a "John Doe" -o mybook.epub -c cover.jpg *.md
    md2epub -m metadata.json chapter*.md

METADATA FILE FORMAT (JSON):
    {
        "title": "Book Title",
        "author": "Author Name",
        "date": "2025-01-01",
        "lang": "en",
        "cover-image": "cover.jpg"
    }

EOF
    exit 1
}

# Function to check if pandoc is installed
check_pandoc() {
    if ! command -v pandoc &> /dev/null; then
        echo -e "${RED}Error: pandoc is not installed${NC}"
        echo "Please install pandoc: sudo apt-get install pandoc"
        exit 1
    fi
}

# Function to prompt for required metadata
prompt_metadata() {
    if [ -z "$TITLE" ]; then
        read -p "Enter book title: " TITLE
        if [ -z "$TITLE" ]; then
            echo -e "${RED}Error: Book title is required${NC}"
            exit 1
        fi
    fi

    if [ -z "$AUTHOR" ]; then
        read -p "Enter author name: " AUTHOR
        if [ -z "$AUTHOR" ]; then
            echo -e "${RED}Error: Author name is required${NC}"
            exit 1
        fi
    fi

    if [ -z "$OUTPUT" ]; then
        # Create output filename from title
        OUTPUT=$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g' | sed 's/--*/-/g' | sed 's/^-//' | sed 's/-$//').epub
        echo -e "${YELLOW}Using output filename: $OUTPUT${NC}"
    fi
}

# Function to create temporary metadata file
create_metadata() {
    local meta_file=$(mktemp)

    cat > "$meta_file" << EOF
---
title: "$TITLE"
author: "$AUTHOR"
date: "$(date +%Y-%m-%d)"
lang: en
EOF

    if [ -n "$COVER" ] && [ -f "$COVER" ]; then
        echo "cover-image: $COVER" >> "$meta_file"
    fi

    echo "---" >> "$meta_file"
    echo "" >> "$meta_file"

    echo "$meta_file"
}

# Parse command line arguments
MARKDOWN_FILES=()

while [[ $# -gt 0 ]]; do
    case $1 in
        -t|--title)
            TITLE="$2"
            shift 2
            ;;
        -a|--author)
            AUTHOR="$2"
            shift 2
            ;;
        -o|--output)
            OUTPUT="$2"
            shift 2
            ;;
        -c|--cover)
            COVER="$2"
            shift 2
            ;;
        -m|--metadata)
            METADATA_FILE="$2"
            shift 2
            ;;
        -h|--help)
            usage
            ;;
        -*)
            echo -e "${RED}Error: Unknown option $1${NC}"
            usage
            ;;
        *)
            MARKDOWN_FILES+=("$1")
            shift
            ;;
    esac
done

# Check if pandoc is installed
check_pandoc

# Check if markdown files were provided
if [ ${#MARKDOWN_FILES[@]} -eq 0 ]; then
    echo -e "${RED}Error: No markdown files provided${NC}"
    usage
fi

# Check if markdown files exist
for file in "${MARKDOWN_FILES[@]}"; do
    if [ ! -f "$file" ]; then
        echo -e "${RED}Error: File not found: $file${NC}"
        exit 1
    fi
done

# Load metadata from file if provided
if [ -n "$METADATA_FILE" ]; then
    if [ ! -f "$METADATA_FILE" ]; then
        echo -e "${RED}Error: Metadata file not found: $METADATA_FILE${NC}"
        exit 1
    fi

    # Extract metadata from JSON file
    if command -v jq &> /dev/null; then
        TITLE=$(jq -r '.title // empty' "$METADATA_FILE")
        AUTHOR=$(jq -r '.author // empty' "$METADATA_FILE")
        COVER=$(jq -r '."cover-image" // empty' "$METADATA_FILE")
    else
        echo -e "${YELLOW}Warning: jq not installed, cannot parse metadata file${NC}"
        echo "Please install jq or provide metadata via command line options"
    fi
fi

# Prompt for any missing required metadata
prompt_metadata

# Check if cover image exists
if [ -n "$COVER" ] && [ ! -f "$COVER" ]; then
    echo -e "${YELLOW}Warning: Cover image not found: $COVER${NC}"
    COVER=""
fi

# Create temporary metadata file
TEMP_META=$(create_metadata)

# Create temporary combined file
TEMP_COMBINED=$(mktemp)

# Combine metadata and all markdown files
cat "$TEMP_META" > "$TEMP_COMBINED"
for file in "${MARKDOWN_FILES[@]}"; do
    echo "" >> "$TEMP_COMBINED"
    cat "$file" >> "$TEMP_COMBINED"
    echo "" >> "$TEMP_COMBINED"
    echo "" >> "$TEMP_COMBINED"
done

# Build pandoc command
PANDOC_CMD="pandoc -o \"$OUTPUT\" \"$TEMP_COMBINED\" --toc --epub-chapter-level=1"

# Add cover image if provided
if [ -n "$COVER" ]; then
    PANDOC_CMD="$PANDOC_CMD --epub-cover-image=\"$COVER\""
fi

# Run pandoc
echo -e "${GREEN}Building epub...${NC}"
echo "Title: $TITLE"
echo "Author: $AUTHOR"
echo "Output: $OUTPUT"
echo "Files: ${MARKDOWN_FILES[*]}"

eval $PANDOC_CMD

# Clean up temporary files
rm "$TEMP_META" "$TEMP_COMBINED"

# Check if epub was created successfully
if [ -f "$OUTPUT" ]; then
    FILE_SIZE=$(du -h "$OUTPUT" | cut -f1)
    echo -e "${GREEN}Success!${NC} Created $OUTPUT ($FILE_SIZE)"
else
    echo -e "${RED}Error: Failed to create epub file${NC}"
    exit 1
fi
