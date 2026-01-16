# Book Skills - Claude Code Tools

Claude Code tools for parsing, summarizing, and condensing books from Markdown files with intelligent chapter detection and target compression ratios.

## Features

- 📚 **Markdown book parsing**: Single file or directory of chapters
- 🔍 **Intelligent chapter detection**: Automatic detection from headers or file structure
- 🎯 **Target ratio condensation**: Compress books by 5:1, 8:1, 10:1, or custom ratios
- 📖 **Readable output**: Condensed books read like books, not summaries
- 🔄 **Long chapter handling**: Progressive chunking for chapters of any length
- 📊 **Progressive summarization**: Layered approach with context preservation
- 💾 **State persistence**: Resume long-running tasks
- ⚡ **TypeScript native**: Full type safety with tsx support
- 🎯 **Claude Code Commands**: `/condense-book` and `/book-summarizer`

## Quick Start

### Condense a Book (Recommended)

```bash
/condense-book
```

This interactive command will:
1. Ask for book path and compression ratio (e.g., 8:1)
2. Parse the book into chapters using `book-parser.ts`
3. Read and condense each chapter (Claude does this directly)
4. Handle long chapters with progressive chunking
5. Save condensed book to `summaries/`

**Compression Ratios:**
- **5:1** - Light (keeps 20% - detailed reading)
- **8:1** - Medium (keeps 12.5% - balanced)
- **10:1** - Heavy (keeps 10% - quick read)
- **15:1** - Extreme (keeps 6.7% - executive summary)

### Summarize a Book (Alternative)

```bash
/book-summarizer
```

Creates progressive summaries with layered detail.

### Manual Usage (Command Line)

```bash
# Parse a book
tsx src/book-parser.ts ./my-book.md

# View parsed output
cat parsed-book.json

# Then use /condense-book command for interactive condensation
```

## Installation

```bash
pnpm install
```

Or with npm:
```bash
npm install
```

## Project Structure

```
book-skills/
├── .claude/
│   ├── commands/
│   │   ├── condense-book.md      # Book condensation command
│   │   └── book-summarizer.md    # Book summarization command
│   └── skills/
│       └── book-summarizer.md    # Claude Code skill definition
├── src/
│   ├── index.ts                  # Main exports
│   ├── book-parser.ts            # Book parsing logic
│   ├── summary-builder.ts        # Progressive summarization framework
│   ├── types/                    # TypeScript definitions
│   ├── parsers/                  # Format-specific parsers (Markdown)
│   └── utils/                    # Utilities
├── summaries/                    # Output directory for condensed books
├── README.md                     # This file
├── package.json
└── tsconfig.json
```

## Usage

### Condense a Book (Target Ratio)

```
/condense-book
```

Interactive command that:
- Parses the book with `tsx src/book-parser.ts`
- Reads `parsed-book.json`
- Claude condenses each chapter to target ratio
- Handles long chapters with progressive chunking
- Saves final output to `summaries/`

### Parse a Book

```bash
# Parse a Markdown book (single file)
tsx src/book-parser.ts path/to/book.md

# Parse a directory of chapter files
tsx src/book-parser.ts path/to/chapters/

# The parser outputs to parsed-book.json
```

### Summarize a Book (Progressive)

**Interactive:**
```
/book-summarizer
```

Claude will interactively help you parse and summarize your book.

### As a TypeScript Module

```typescript
import { BookParser } from './index';

// Parse a book (works with single file or directory)
const parser = new BookParser();
const book = await parser.parseFile('./my-book.md');

console.log(`Found ${book.chapters.length} chapters`);

// Then use Claude to condense via /condense-book command
// Or integrate ProgressiveSummaryBuilder for custom workflows
```

## How It Works

### Book Condensation (Target Ratio)

The `/condense-book` command guides Claude through:

1. **Parse**: Run `tsx src/book-parser.ts` to extract chapters
2. **Calculate**: Determine target length per chapter (original / ratio)
3. **Read**: Claude reads each chapter from `parsed-book.json`
4. **Chunk** (if needed): For chapters > 8000 chars, split at paragraphs
5. **Condense**: Claude condenses each chunk:
   - First chunk → condensed₁
   - Second chunk + condensed₁ → condensed₂
   - Append chunks progressively
6. **Write**: Save to `summaries/` with metadata

**Key Feature**: Claude writes condensed text that reads like a book, not a summary. Natural prose, not bullet points.

**No intermediate TypeScript tools needed** - Claude does all the actual condensation work directly.

### Progressive Summarization

1. **Parsing**: Extract chapters from:
   - Single Markdown files (chapters detected from `#` headers)
   - Directories of `.md` files (each file = one chapter)

2. **Chapter Detection**: Intelligent pattern matching identifies chapter boundaries

3. **Summarization**: Progressive layered approach:
   - Chunks text with overlap for context
   - Maintains rolling window of recent summaries
   - Builds from detailed to executive-level summaries

4. **State Management**: Saves progress to `./state/` for resumable processing

## Supported Formats

Currently supports:
- ✅ Markdown (.md) files with YAML frontmatter
- ✅ Directory-based chapter organization
- 🚧 PDF, EPUB, DOCX, TXT (planned)

## Development

```bash
# Development mode with watch
pnpm run dev

# Type checking
pnpm run type-check

# Build to dist/
pnpm run build

# Format code
pnpm run format
```

## Documentation

- [SKILL.md](SKILL.md) - Complete API reference and detailed documentation
- [PLAN.md](PLAN.md) - Architecture and design decisions
- [.claude/skills/book-summarizer.md](.claude/skills/book-summarizer.md) - Claude Code skill definition

## Requirements

- Node.js 20+
- TypeScript 5.0+
- npm or yarn

## License

MIT
# book-skills
