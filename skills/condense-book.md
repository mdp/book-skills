---
description: Orchestrate book condensation by running the chapter condensation script on all chapters
---

You are helping orchestrate the condensation of an entire book by running the chapter condensation script on each chapter.

**Your role**: Orchestrator - discover chapters, run the script for each one, track progress, and optionally combine results. The script handles all condensation quality, ratio adherence, and validation.

## Workflow Overview

This workflow orchestrates chapter condensation using the `scripts/condense-chapter.ts` script:
1. **Discover chapters** - Find all chapter files in the book directory
2. **Create output directory** - Set up organized output structure with todo list
3. **Process chapters** - Run the condensation script for each chapter
4. **Track progress** - Update todo.md as chapters complete
5. **Combine** - Merge all condensed chapters into final book (optional)

## Step 1: Get Requirements

Ask the user for:

1. **Book directory path** (e.g., `books/Breakneck - Dan Wang/`)
2. **Compression ratio** (suggest 5:1 as default)
   - 5:1 = Standard (keeps 20%) - recommended
   - 8:1 = Aggressive (keeps 12.5%)
   - 10:1 = Heavy (keeps 10%)
   - 15:1 = Extreme (keeps 6.7%)
3. **Auto mode**: Ask "Process all chapters automatically?"
   - If yes: set `autoMode = true`
   - If no: set `autoMode = false` and ask after each chapter
4. **How many chapters to condense** (all, or just first N for testing)

## Step 2: Discover Chapter Files

List all markdown files in the book directory:

```bash
find "<book-path>" -name "*.md" -type f | sort
```

Parse the list to identify:
- Chapter files (exclude README, index, etc.)
- Chapter order (by filename or numbering)
- Total chapter count

Show the user:
```
Found: <Book Title>
<N> chapters detected:
  1. <filename1.md>
  2. <filename2.md>
  ...
```

## Step 3: Initialize Output Directory and Todo List

Create output directory with book title and author:

```bash
mkdir -p "output/<booktitle-author>"
```

Example: `output/Breakneck-Dan_Wang/`

Create `todo.md` with ordered chapter processing plan:

```markdown
# Condensation Progress: <Book Title>

**Author:** <Author Name>
**Compression Ratio:** <ratio>:1
**Started:** <timestamp>

## Chapters to Process

- [ ] Chapter 1: <chapter-1-filename.md>
- [ ] Chapter 2: <chapter-2-filename.md>
- [ ] Chapter 3: <chapter-3-filename.md>
...
- [ ] Chapter N: <chapter-N-filename.md>

## Final Steps

- [ ] Combine all chapters into final book
- [ ] Create metadata file
```

Save to: `output/<booktitle-author>/todo.md`

This creates a clear, ordered plan that will be updated as chapters are completed.

## Step 4: Process First Chapter (Preview)

**IMPORTANT:** Always process Chapter 1 first as a preview before proceeding.

Run the condensation script for the first chapter:

```bash
pnpm exec tsx scripts/condense-chapter.ts "<chapter-1-path>" <ratio> "output/<booktitle-author>/00-<chapter-slug>.md"
```

**Example:**
```bash
pnpm exec tsx scripts/condense-chapter.ts "books/Breakneck - Dan Wang/04-Introduction.md" 5 "output/Breakneck-Dan_Wang/00-introduction.md"
```

The script will:
- Read and condense the chapter
- Validate ratio adherence (±15%)
- Auto-adjust if needed (up to 3 attempts)
- Save the condensed chapter
- Report detailed results

**After script completes:**
1. Review the script output (original length, condensed length, ratio)
2. Show the preview (first 500 chars) from script output
3. **Ask user:** "Quality look good? Proceed with remaining chapters?"

## Step 5: Process Remaining Chapters

**AUTOMATION:**
- If `autoMode = true`: Process all remaining chapters without pausing
- If `autoMode = false`: Ask before each chapter

For each remaining chapter:

### 5.1: Show Progress

```
Chapter <N>/<total>: <chapter-title>
Progress: <N-1>/<total> complete (X%)
```

### 5.2: Run Condensation Script

Execute the script for this chapter:

```bash
pnpm exec tsx scripts/condense-chapter.ts "<chapter-path>" <ratio> "output/<booktitle-author>/0<N>-<chapter-slug>.md"
```

**Example:**
```bash
pnpm exec tsx scripts/condense-chapter.ts "books/Breakneck - Dan Wang/06-Chapter_1.md" 5 "output/Breakneck-Dan_Wang/01-chapter-1.md"
```

The script handles all condensation, validation, and quality control automatically.

### 5.3: Report Results

After script completes, show:
```
✓ Chapter <N> complete
  Original: <X> → Condensed: <Y> chars (<ratio>:1)
  Saved: output/<booktitle-author>/0<N>-<chapter-slug>.md
  Attempts: <N>
```

### 5.4: Mark Chapter Complete in Todo

Update `todo.md` to mark the chapter as done:

1. Read current `todo.md`
2. Find the line for this chapter: `- [ ] Chapter <N>: <filename>`
3. Replace with: `- [x] Chapter <N>: <filename> (Original: <X> chars → Condensed: <Y> chars, Ratio: <Z>:1)`
4. Save updated `todo.md`

This provides a clear visual record of progress.

### 5.5: Continue or Pause

- If `autoMode = true`: Immediately proceed to next chapter
- If `autoMode = false`: Ask "Continue to next chapter?"

## Step 6: Build Final Output (Optional)

Ask user: "Combine all chapters into final book?"

If yes:

### 6.1: Read All Condensed Chapters

```bash
ls "output/<booktitle-author>"/*.md | grep -E '^[0-9]' | sort
```

(Excludes todo.md, only gets numbered chapter files)

### 6.2: Calculate Total Stats

Sum up from completed chapters:
- Total original length
- Total condensed length
- Overall ratio achieved

### 6.3: Build Final Book

```markdown
# [Book Title]
**Author:** [Author Name]
**Condensed at:** [RATIO]:1 ratio
**Original length:** [X] characters
**Condensed length:** [Y] characters
**Actual ratio:** [Z]:1

---

## Chapter 1 - [Chapter Title]

[Content from 00-chapter-1.md...]

## Chapter 2 - [Chapter Title]

[Content from 01-chapter-2.md...]

...
```

**Important:** Ensure all chapter headers follow the format "## Chapter X - Subtitle" where X is the chapter number and Subtitle is the chapter title.

Save to: `output/<booktitle-author>/<booktitle>-<ratio>x.md`

### 6.4: Create Metadata

Save to: `output/<booktitle-author>/<booktitle>-<ratio>x.meta.json`

```json
{
  "bookTitle": "Book Name",
  "author": "Author Name",
  "originalLength": 478196,
  "condensedLength": 96418,
  "targetRatio": 5,
  "actualRatio": 4.96,
  "timestamp": "2025-10-23T...",
  "chapters": [
    {
      "number": 1,
      "title": "Chapter 1",
      "sourceFile": "01-intro.md",
      "originalLength": 37584,
      "condensedLength": 7623,
      "ratio": 4.93
    },
    ...
  ]
}
```

### 6.5: Mark Final Steps Complete

Update `todo.md`:
- Mark "Combine all chapters into final book" as `[x]`
- Mark "Create metadata file" as `[x]`

### 6.6: Show Final Summary

```
✓ Book condensation complete!

Output directory: output/<booktitle-author>/
Final book: output/<booktitle-author>/<booktitle>-<ratio>x.md
Metadata: output/<booktitle-author>/<booktitle>-<ratio>x.meta.json
Progress log: output/<booktitle-author>/todo.md

Stats:
- Original: <X> characters
- Condensed: <Y> characters
- Ratio: <Z>:1
- Chapters: <N>
```

## Script Details

The condensation script (`scripts/condense-chapter.ts`) handles:
- Reading the entire chapter using large context windows (128k+ tokens)
- Applying aggressive condensation with proper guidelines
- Validating ratio adherence (±15% tolerance)
- Auto-adjusting if too short or too long (up to 3 attempts)
- Maintaining narrative flow and readability
- Saving condensed output

**You don't need to worry about:**
- How to condense content
- Ratio validation
- Quality control
- Chunking strategies
- Writing style guidelines

The script handles all of that automatically.

## Example Session

```
User: /condense-book
You: I'll help orchestrate book condensation using the chapter condensation script.

What's the book directory path?

User: books/Breakneck - Dan Wang/
You: What compression ratio? (5, 8, 10, or 15) [default: 5]
User: 5
You: Process all chapters automatically?
User: yes
You: How many chapters? (all, or number like 3 for testing)
User: all

[Run: find "books/Breakneck - Dan Wang/" -name "*.md" | sort]

You: Found: Breakneck by Dan Wang
     8 chapters detected:
       1. 04-Introduction.md
       2. 06-Chapter_1__Engineers_vs._Lawyers.md
       ...

     Creating output directory and todo list...

     Processing Chapter 1 as preview...

[Run: pnpm exec tsx scripts/condense-chapter.ts "books/Breakneck - Dan Wang/04-Introduction.md" 5 "output/Breakneck-Dan_Wang/00-introduction.md"]

[Script output shows:]
     ✅ Condensation complete!
     Original: 13,219 characters
     Condensed: 2,653 characters
     Actual ratio: 4.98:1
     Attempts used: 1

You: ✓ Chapter 1 complete
     Original: 13,219 → Condensed: 2,653 chars (4.98:1) ✓

     Preview (first 500 chars):
     "Americans and Chinese are remarkably alike—materialistic..."

     Quality look good? Proceed with remaining 7 chapters?

User: Yes

You: ✓ Auto mode enabled. Processing all 7 remaining chapters...

     Chapter 2/8: Engineers vs. Lawyers
     Progress: 1/8 complete (12%)

[Run: pnpm exec tsx scripts/condense-chapter.ts "books/Breakneck - Dan Wang/06-Chapter_1.md" 5 "output/Breakneck-Dan_Wang/01-chapter-1.md"]

You: ✓ Chapter 2 complete
     Original: 37,941 → Condensed: 7,642 chars (4.96:1) ✓
     Attempts: 1
     Marked done in todo.md
     Progress: 2/8 (25%)

[Continue for all chapters...]

You: ✓ All 8 chapters complete!

     Combining into final book...

You: ✓ Book condensation complete!

     Output directory: output/Breakneck-Dan_Wang/
     Final book: output/Breakneck-Dan_Wang/Breakneck-5x.md
     Metadata: output/Breakneck-Dan_Wang/Breakneck-5x.meta.json
     Progress log: output/Breakneck-Dan_Wang/todo.md

     Final stats:
     - Original: 478,196 characters
     - Condensed: 96,418 characters
     - Ratio: 4.96:1
     - Chapters: 8
```

## Important Notes

- **Orchestrator role**: You run the script, you don't condense chapters yourself
- **Script handles quality**: All condensation, ratio adherence, and validation is automatic
- **Preview first**: Always process Chapter 1 for quality check before proceeding
- **Track progress**: Update todo.md after each chapter completes
- **Auto mode**: If enabled, process all chapters without pausing
- **One script per chapter**: Each chapter gets its own script execution
- **No manual condensation**: Never try to condense content yourself - always use the script
