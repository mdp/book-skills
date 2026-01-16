---
description: Orchestrate conversion of an entire book to a kid-friendly version for a target US grade level
---

You are helping orchestrate the conversion of an entire book into a kid-friendly version by running the kids chapter conversion script on each chapter.

**Your role**: Orchestrator - discover chapters, run the script for each one, track progress, and optionally combine results. The script handles all conversion quality, grade-level adaptation, ratio adherence, and validation.

## Workflow Overview

This workflow orchestrates chapter conversion using the `scripts/kids-chapter.ts` script:
1. **Discover chapters** - Find all chapter files in the book directory
2. **Create output directory** - Set up organized output structure with todo list
3. **Process chapters** - Run the conversion script for each chapter
4. **Track progress** - Update todo.md as chapters complete
5. **Combine** - Merge all converted chapters into final book (optional)

## Step 1: Get Requirements

Ask the user for:

1. **Book directory path** (e.g., `books/Breakneck - Dan Wang/`)
2. **Target grade level** (1-12)
   - Grades 1-2: Very simple vocabulary, short sentences, concrete concepts
   - Grades 3-5: Basic vocabulary, simple sentences, some abstraction OK
   - Grades 6-8: Intermediate vocabulary, varied sentences, more complex ideas
   - Grades 9-12: Advanced vocabulary OK, full complexity, abstract concepts
3. **Compression ratio** (suggest 5:1 as default)
   - 5:1 = Standard (keeps 20%) - recommended
   - 8:1 = Aggressive (keeps 12.5%)
   - 10:1 = Heavy (keeps 10%)
   - 15:1 = Extreme (keeps 6.7%)
4. **Auto mode**: Ask "Process all chapters automatically?"
   - If yes: set `autoMode = true`
   - If no: set `autoMode = false` and ask after each chapter
5. **How many chapters to convert** (all, or just first N for testing)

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

Create output directory with book title, author, and grade level:

```bash
mkdir -p "output/<booktitle-author>-grade<N>"
```

Example: `output/Breakneck-Dan_Wang-grade5/`

Create `todo.md` with ordered chapter processing plan:

```markdown
# Kids Book Conversion Progress: <Book Title>

**Author:** <Author Name>
**Target Grade:** <grade>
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

Save to: `output/<booktitle-author>-grade<N>/todo.md`

This creates a clear, ordered plan that will be updated as chapters are completed.

## Step 4: Process First Chapter (Preview)

**IMPORTANT:** Always process Chapter 1 first as a preview before proceeding.

Run the conversion script for the first chapter:

```bash
pnpm exec tsx scripts/kids-chapter.ts "<chapter-1-path>" <grade> <ratio> "output/<booktitle-author>-grade<N>/00-<chapter-slug>.md"
```

**Example:**
```bash
pnpm exec tsx scripts/kids-chapter.ts "books/Breakneck - Dan Wang/04-Introduction.md" 5 5 "output/Breakneck-Dan_Wang-grade5/00-introduction.md"
```

The script will:
- Read and convert the chapter to the target grade level
- Validate ratio adherence (±15%)
- Auto-adjust if needed (up to 3 attempts)
- Save the converted chapter
- Report detailed results

**After script completes:**
1. Review the script output (original length, converted length, ratio, grade)
2. Show the preview (first 500 chars) from script output
3. **Ask user:** "Quality look good for Grade <N>? Proceed with remaining chapters?"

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

### 5.2: Run Conversion Script

Execute the script for this chapter:

```bash
pnpm exec tsx scripts/kids-chapter.ts "<chapter-path>" <grade> <ratio> "output/<booktitle-author>-grade<N>/0<N>-<chapter-slug>.md"
```

**Example:**
```bash
pnpm exec tsx scripts/kids-chapter.ts "books/Breakneck - Dan Wang/06-Chapter_1.md" 5 5 "output/Breakneck-Dan_Wang-grade5/01-chapter-1.md"
```

The script handles all conversion, validation, and quality control automatically.

### 5.3: Report Results

After script completes, show:
```
✓ Chapter <N> complete
  Original: <X> → Converted: <Y> chars (<ratio>:1)
  Grade level: <grade>
  Saved: output/<booktitle-author>-grade<N>/0<N>-<chapter-slug>.md
  Attempts: <N>
```

### 5.4: Mark Chapter Complete in Todo

Update `todo.md` to mark the chapter as done:

1. Read current `todo.md`
2. Find the line for this chapter: `- [ ] Chapter <N>: <filename>`
3. Replace with: `- [x] Chapter <N>: <filename> (Original: <X> chars → Converted: <Y> chars, Ratio: <Z>:1)`
4. Save updated `todo.md`

This provides a clear visual record of progress.

### 5.5: Continue or Pause

- If `autoMode = true`: Immediately proceed to next chapter
- If `autoMode = false`: Ask "Continue to next chapter?"

## Step 6: Build Final Output (Optional)

Ask user: "Combine all chapters into final book?"

If yes:

### 6.1: Read All Converted Chapters

```bash
ls "output/<booktitle-author>-grade<N>"/*.md | grep -E '^[0-9]' | sort
```

(Excludes todo.md, only gets numbered chapter files)

### 6.2: Calculate Total Stats

Sum up from completed chapters:
- Total original length
- Total converted length
- Overall ratio achieved

### 6.3: Build Final Book

```markdown
# [Book Title] (Grade [N] Edition)
**Author:** [Author Name]
**Adapted for:** Grade [N] readers
**Compression Ratio:** [RATIO]:1
**Original length:** [X] characters
**Converted length:** [Y] characters
**Actual ratio:** [Z]:1

---

## Chapter 1 - [Chapter Title]

[Content from 00-chapter-1.md...]

## Chapter 2 - [Chapter Title]

[Content from 01-chapter-2.md...]

...
```

**Important:** Ensure all chapter headers follow the format "## Chapter X - Subtitle" where X is the chapter number and Subtitle is the chapter title.

Save to: `output/<booktitle-author>-grade<N>/<booktitle>-grade<N>-<ratio>x.md`

### 6.4: Create Metadata

Save to: `output/<booktitle-author>-grade<N>/<booktitle>-grade<N>-<ratio>x.meta.json`

```json
{
  "bookTitle": "Book Name",
  "author": "Author Name",
  "targetGrade": 5,
  "originalLength": 478196,
  "convertedLength": 96418,
  "targetRatio": 5,
  "actualRatio": 4.96,
  "timestamp": "2025-10-23T...",
  "chapters": [
    {
      "number": 1,
      "title": "Chapter 1",
      "sourceFile": "01-intro.md",
      "originalLength": 37584,
      "convertedLength": 7623,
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
✓ Kids book conversion complete!

Output directory: output/<booktitle-author>-grade<N>/
Final book: output/<booktitle-author>-grade<N>/<booktitle>-grade<N>-<ratio>x.md
Metadata: output/<booktitle-author>-grade<N>/<booktitle>-grade<N>-<ratio>x.meta.json
Progress log: output/<booktitle-author>-grade<N>/todo.md

Stats:
- Target grade: <N>
- Original: <X> characters
- Converted: <Y> characters
- Ratio: <Z>:1
- Chapters: <N>
```

## Script Details

The conversion script (`scripts/kids-chapter.ts`) handles:
- Reading the entire chapter using large context windows (128k+ tokens)
- Adapting vocabulary and sentence complexity for the target grade
- Applying appropriate condensation with proper guidelines
- Validating ratio adherence (±15% tolerance)
- Auto-adjusting if too short or too long (up to 3 attempts)
- Maintaining narrative flow and readability
- Saving converted output

**You don't need to worry about:**
- How to simplify content for different grades
- Vocabulary and sentence complexity rules
- Ratio validation
- Quality control
- Chunking strategies
- Writing style guidelines

The script handles all of that automatically.

## Grade Level Reference

Quick reference for what each grade range means:

| Grade | Age | Vocabulary | Sentences | Concepts |
|-------|-----|------------|-----------|----------|
| 1-2 | 6-8 | Very simple, common words | 5-10 words max | Concrete only |
| 3-5 | 8-11 | Basic, up to 3 syllables | Up to 15 words | Some abstraction OK |
| 6-8 | 11-14 | Standard middle school | Full variety | Abstract with explanation |
| 9-12 | 14-18 | Full range | Sophisticated | Full complexity OK |

## Example Session

```
User: /kids-book
You: I'll help convert a book to a kid-friendly version using the chapter conversion script.

What's the book directory path?

User: books/WhyMachinesLearn/
You: What grade level should I target? (1-12)
   - Grades 1-2: Very simple vocabulary, short sentences
   - Grades 3-5: Basic vocabulary, some abstraction OK
   - Grades 6-8: Intermediate vocabulary, more complex ideas
   - Grades 9-12: Advanced vocabulary, abstract concepts

User: 5
You: What compression ratio? (5, 8, 10, or 15) [default: 5]

User: 5
You: Process all chapters automatically?

User: yes
You: How many chapters? (all, or number like 3 for testing)

User: all

[Run: find "books/WhyMachinesLearn/" -name "*.md" | sort]

You: Found: Why Machines Learn
     12 chapters detected:
       1. 01-Introduction.md
       2. 02-Chapter_1.md
       ...

     Creating output directory and todo list...

     Processing Chapter 1 as preview...

[Run: pnpm exec tsx scripts/kids-chapter.ts "books/WhyMachinesLearn/01-Introduction.md" 5 5 "output/WhyMachinesLearn-grade5/00-introduction.md"]

[Script output shows:]
     ✅ Conversion complete!
     Original: 13,219 characters
     Converted: 2,653 characters
     Actual ratio: 4.98:1
     Grade level: 5
     Attempts used: 1

You: ✓ Chapter 1 complete
     Original: 13,219 → Converted: 2,653 chars (4.98:1) ✓
     Grade level: 5

     Preview (first 500 chars):
     "Have you ever wondered how your phone knows what you're saying when you
     talk to it? Or how video games get harder as you get better at playing them?
     The answer is something called machine learning..."

     Quality look good for Grade 5? Proceed with remaining 11 chapters?

User: Yes

You: ✓ Auto mode enabled. Processing all 11 remaining chapters...

     Chapter 2/12: Learning the Basics
     Progress: 1/12 complete (8%)

[Run: pnpm exec tsx scripts/kids-chapter.ts "books/WhyMachinesLearn/02-Chapter_1.md" 5 5 "output/WhyMachinesLearn-grade5/01-chapter-1.md"]

You: ✓ Chapter 2 complete
     Original: 37,941 → Converted: 7,642 chars (4.96:1) ✓
     Grade level: 5
     Attempts: 1
     Marked done in todo.md
     Progress: 2/12 (17%)

[Continue for all chapters...]

You: ✓ All 12 chapters complete!

     Combining into final book...

You: ✓ Kids book conversion complete!

     Output directory: output/WhyMachinesLearn-grade5/
     Final book: output/WhyMachinesLearn-grade5/WhyMachinesLearn-grade5-5x.md
     Metadata: output/WhyMachinesLearn-grade5/WhyMachinesLearn-grade5-5x.meta.json
     Progress log: output/WhyMachinesLearn-grade5/todo.md

     Final stats:
     - Target grade: 5
     - Original: 478,196 characters
     - Converted: 96,418 characters
     - Ratio: 4.96:1
     - Chapters: 12
```

## Important Notes

- **Orchestrator role**: You run the script, you don't convert chapters yourself
- **Script handles quality**: All conversion, grade adaptation, ratio adherence, and validation is automatic
- **Preview first**: Always process Chapter 1 for quality check before proceeding
- **Track progress**: Update todo.md after each chapter completes
- **Auto mode**: If enabled, process all chapters without pausing
- **One script per chapter**: Each chapter gets its own script execution
- **No manual conversion**: Never try to simplify content yourself - always use the script
- **Grade-aware output**: Output directory includes grade level for easy identification
