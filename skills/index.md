# Book Skills Index

This directory contains AI-executable skills for book processing, condensing, and conversion tasks.

## Available Skills

### 1. condense-book.md
**Purpose:** Condense an entire book by processing all chapters in one session

**Use when:**
- You need to condense a complete book with multiple chapters
- You want automated processing of all chapters
- You need to maintain a target compression ratio across the entire book

**Key Features:**
- Discovers and processes all chapter files automatically
- Creates output directory: `output/[booktitle-author]/`
- Maintains progress tracking with `todo.md` checklist
- Supports preview mode (process Chapter 1 first for quality check)
- Auto mode for uninterrupted processing
- Combines all chapters into final condensed book
- Target ratios: 5:1 (standard), 8:1, 10:1, or 15:1

**Output:**
- Individual condensed chapters in `output/[booktitle-author]/`
- Progress tracking in `todo.md`
- Combined final book with metadata

---

### 2. condense-chapter.md
**Purpose:** Condense a single book chapter to a target compression ratio

**Use when:**
- You need to condense just one chapter
- You want to test condensation on a sample chapter
- You're working with individual chapter files

**Key Features:**
- Handles both small (<8000 chars) and large chapters
- Uses three-pass progressive chunking for large chapters
- Non-interactive mode (can provide all params upfront)
- Maintains narrative flow and readability
- Target ratios: 5:1 (standard), 8:1, 10:1, or 15:1

**Non-Interactive Mode:**
Can be called with parameters like:
```
Chapter file: path/to/chapter.md
Compression ratio: 5
Output file: path/to/output.md
```

**Chunking Strategy:**
- Pass 1: Condense each chunk individually
- Pass 2: Progressive combination with overlap removal
- Pass 3: Final validation and cross-chunk redundancy removal

---

### 3. kids-book.md
**Purpose:** Convert an entire book to a kid-friendly version for a target US grade level (1-12)

**Use when:**
- You want to adapt a complete book for younger readers
- You need simplified vocabulary and concepts for a specific grade level
- You want automated processing of all chapters with grade-appropriate adaptation

**Key Features:**
- Targets specific US grade levels (1-12)
- Adapts vocabulary, sentence complexity, and concepts for target age
- Condenses content while simplifying (configurable ratio)
- Creates output directory: `output/[booktitle-author]-grade[N]/`
- Maintains progress tracking with `todo.md` checklist
- Preview mode (process Chapter 1 first for quality check)
- Auto mode for uninterrupted processing
- Combines all chapters into final kid-friendly book

**Grade Level Guidelines:**
- Grades 1-2: Very simple vocabulary, 5-10 word sentences, concrete concepts
- Grades 3-5: Basic vocabulary, up to 15 word sentences, some abstraction OK
- Grades 6-8: Intermediate vocabulary, varied sentences, abstract concepts with explanation
- Grades 9-12: Full vocabulary range, sophisticated sentences, full complexity

**Output:**
- Individual converted chapters in `output/[booktitle-author]-grade[N]/`
- Progress tracking in `todo.md`
- Combined final book with metadata (includes target grade)

---

### 4. kids-chapter.md
**Purpose:** Convert a single chapter to a kid-friendly version for a target US grade level

**Use when:**
- You need to convert just one chapter for younger readers
- You want to test grade-level adaptation on a sample chapter
- You're working with individual chapter files

**Key Features:**
- Targets specific US grade levels (1-12)
- Adapts vocabulary and sentence complexity automatically
- Configurable compression ratio (5:1 default)
- Non-interactive mode (can provide all params upfront)
- Maintains narrative flow while simplifying

**Non-Interactive Mode:**
Can be called with parameters like:
```
Chapter file: path/to/chapter.md
Grade: 5
Compression ratio: 5
Output file: path/to/output.md
```

**Quality Focus:**
- Still reads like a book chapter, not a textbook
- Preserves storytelling and engaging examples
- Simplifies rather than summarizes

---

### 5. md2epub.md
**Purpose:** Convert markdown files to epub format using pandoc

**Use when:**
- You need to create an epub from markdown files
- You have a collection of chapter files to combine into an ebook
- You want a proper ebook format with table of contents

**Key Features:**
- Discovers all markdown files in a directory
- Supports metadata file (JSON format) or interactive input
- Creates table of contents automatically
- Handles cover images
- Chapter level configuration
- Proper metadata (title, author, date, language, ISBN)

**Metadata Format:**
```json
{
  "title": "Book Title",
  "author": "Author Name",
  "date": "2025-01-01",
  "lang": "en",
  "cover-image": "cover.jpg",
  "publisher": "Publisher Name",
  "isbn": "978-..."
}
```

**Requirements:**
- Requires `pandoc` to be installed on the system

---

## Quick Start

1. **To condense an entire book:**
   - Use `condense-book.md`
   - Point to book directory in `books/[booktitle]/`
   - Output will be in `output/[booktitle-author]/`

2. **To condense a single chapter:**
   - Use `condense-chapter.md`
   - Provide chapter file path and compression ratio
   - Optionally specify output file

3. **To create a kids version of an entire book:**
   - Use `kids-book.md`
   - Point to book directory and specify target grade (1-12)
   - Output will be in `output/[booktitle-author]-grade[N]/`

4. **To create a kids version of a single chapter:**
   - Use `kids-chapter.md`
   - Provide chapter file, target grade (1-12), and compression ratio
   - Optionally specify output file

5. **To create an epub:**
   - Use `md2epub.md`
   - Provide directory with markdown files
   - Supply metadata or use existing metadata file

## Compression Ratios Guide

- **5:1** (Standard) - Keeps 20% of content, recommended for most books
- **8:1** (Aggressive) - Keeps 12.5% of content
- **10:1** (Heavy) - Keeps 10% of content
- **15:1** (Extreme) - Keeps 6.7% of content, very condensed

## Project Structure

```
book-skills/
├── skills/             # Skills (this directory)
│   ├── index.md        # This file
│   ├── condense-book.md
│   ├── condense-chapter.md
│   ├── kids-book.md
│   ├── kids-chapter.md
│   └── md2epub.md
├── scripts/            # TypeScript implementation scripts
│   ├── condense-chapter.ts
│   └── kids-chapter.ts
├── books/              # Input books
├── output/             # Processed output
│   ├── [booktitle-author]/        # Condensed book output
│   └── [booktitle-author]-grade[N]/  # Kids version output
└── test-chapters/      # Test data
