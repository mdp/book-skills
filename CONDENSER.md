# Book Condenser - Quick Reference

## What It Does

Condenses books by a target compression ratio (e.g., 8:1) while maintaining readability. The condensed output reads like a book, not a summary.

## Architecture

**Simple and direct:**
1. TypeScript parser (`book-parser.ts`) extracts chapters
2. Claude reads the parsed chapters
3. Claude condenses each chapter directly
4. Claude writes the final output

**No orchestration scripts needed** - the `/condense-book` command gives Claude clear instructions to do all the condensation work.

## Key Features

### 1. Target Ratio Compression

Specify how much to compress:
- **5:1** = Keep 20% (light condensation)
- **8:1** = Keep 12.5% (balanced)
- **10:1** = Keep 10% (heavy)
- **15:1** = Keep 6.7% (extreme)

### 2. Handles Long Chapters

For chapters > 8000 characters, Claude:
1. Splits into chunks at paragraph boundaries
2. Condenses first chunk → summary₁
3. Condenses second chunk + summary₁ → summary₂
4. Continues progressively
5. Concatenates all summaries for final chapter

### 3. Maintains Readability

Claude writes with:
- Natural narrative flow
- Complete sentences and paragraphs
- Engaging prose
- Author's voice maintained
- No bullet points or dry summaries

## Usage

### Interactive (Recommended)

```bash
/condense-book
```

Claude will:
1. Ask for book path
2. Ask for compression ratio
3. Parse using `tsx src/book-parser.ts`
4. Show book structure and targets
5. Condense each chapter
6. Save to `summaries/`

### Manual Steps

```bash
# 1. Parse the book
tsx src/book-parser.ts ./my-book.md

# 2. Check parsed output
cat parsed-book.json

# 3. Use /condense-book command
/condense-book
```

## How Chunking Works

### Example: 25,000 character chapter with 8:1 ratio

**Target**: 25,000 / 8 = 3,125 chars

**Process**:
1. Split into 3 chunks: ~8000, ~8000, ~9000 chars
2. Chunk 1: Claude condenses 8000 → ~1000 chars
3. Chunk 2: Claude reads chunk + previous 1000 chars context → condenses to ~1000 chars
4. Chunk 3: Claude reads chunk + previous 1000 chars context → condenses to ~1125 chars
5. Final: Concatenate all → 3,125 chars total

**Result**: 25,000 → 3,125 = 8:1 ratio achieved ✓

## Output Structure

```markdown
# Book Title
**Author:** Author Name
**Condensed at:** 8:1 ratio
**Original length:** 150,000 characters
**Condensed length:** 18,750 characters

---

## Chapter 1: Introduction

[Condensed chapter 1 - reads like a book, not a summary...]

The introduction establishes the core premise that...

## Chapter 2: Main Ideas

[Condensed chapter 2 - continues the narrative...]

Building on the foundation, the author explores...
```

## Writing Style

**Good condensation** (reads like a book):
> Compound interest transforms modest investments into substantial wealth. When returns generate their own returns, the effect compounds exponentially. A $10,000 investment at 10% annual return becomes $174,494 in 30 years—not through simple addition, but through the power of exponential growth.

**Bad condensation** (reads like notes):
> This section discusses compound interest. The author explains that returns generate returns. An example shows $10k growing to $174k over time.

## Files Created

### Condensed Book
`summaries/<book-title>-<ratio>x.md`

### Metadata
`summaries/<book-title>-<ratio>x.meta.json`

```json
{
  "originalLength": 150000,
  "condensedLength": 18750,
  "actualRatio": 8.0,
  "targetRatio": 8,
  "timestamp": "2025-10-19T...",
  "chapters": [
    {
      "title": "Chapter 1",
      "originalLength": 25000,
      "condensedLength": 3125,
      "ratio": 8.0
    }
  ]
}
```

## Example Workflow

```
User: /condense-book
Claude: I'll help you condense a book. What's the path?
User: ./books/deep-work.md
Claude: What compression ratio? (5, 8, 10, or 15) [default: 8]
User: 8

[Runs: tsx src/book-parser.ts ./books/deep-work.md]
[Reads: parsed-book.json]

Claude: Found "Deep Work" by Cal Newport
        4 chapters, 45,234 characters
        Target: ~5,654 characters (8:1)

        Proceed?
User: yes

Claude: Processing...

        Chapter 1/4: The Idea (12,345 → ~1,543 chars)
        [Reads chapter 1, condenses it]
        ✓ Condensed to 1,521 chars (8.1:1)

        Chapter 2/4: The Rules (10,123 → ~1,265 chars)
        [Reads chapter 2, condenses it]
        ✓ Condensed to 1,248 chars (8.1:1)

        [Continues for all chapters...]

        ✓ Saved: summaries/deep-work-8x.md
        ✓ Metadata: summaries/deep-work-8x.meta.json

        Final: 45,234 → 5,641 chars (8.02:1)
```

## Guidelines

**DO:**
- Write complete, flowing sentences
- Use natural transitions
- Maintain narrative momentum
- Keep vivid examples
- Preserve author's voice
- Use paragraphs, not bullets

**DON'T:**
- Write "The author discusses..."
- Use bullet point summaries
- Create dry abstracts
- Make it read like notes
- Remove all examples
- Lose engaging tone

## Tips

1. **Test first**: Run on one chapter to calibrate ratio
2. **Quality over precision**: Better 8.5:1 and readable than exactly 8:1 and choppy
3. **Preserve key insights**: Don't sacrifice important ideas for ratio
4. **Maintain flow**: Each sentence should lead naturally to the next
5. **Keep best examples**: Not all examples, but the most illuminating ones

## How This Differs from Summarization

| Feature | Condenser | Typical Summary |
|---------|-----------|-----------------|
| Output style | Reads like book | Bullet points / outline |
| Tone | Engaging narrative | Academic / dry |
| Examples | Best examples kept | Examples removed |
| Ratio control | Precise (8:1) | Variable |
| Use case | Readable shortened book | Quick overview |

## Technical Details

### Parser Tool
- **Location**: `src/book-parser.ts`
- **Input**: Markdown file or directory
- **Output**: `parsed-book.json`
- **Detects**: Chapters from `#` headers or filenames

### Command
- **Location**: `.claude/commands/condense-book.md`
- **Type**: Claude Code slash command
- **Function**: Instructions for Claude to condense

### No Orchestration Layer
The old approach had a `book-condenser.ts` that tried to orchestrate LLM calls. This was removed because:
- Claude Code skills have Claude do the work directly
- No need for intermediate orchestration
- Simpler and more maintainable

## Comparison to Book Summarizer

The project has two approaches:

**`/condense-book`** (this tool):
- Target-driven (hit specific ratio)
- Output reads like a book
- Progressive chunking for long chapters
- Best for: Creating readable shortened versions

**`/book-summarizer`**:
- Summary-driven (extract key points)
- Output is summary layers
- Framework-based approach
- Best for: Study guides and analysis
