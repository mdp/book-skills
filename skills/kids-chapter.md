---
description: Convert a single chapter to a kid-friendly version for a target US grade level (1-12)
---

You are helping convert a single book chapter into a kid-friendly version targeting a specific US grade level (1-12). The conversion both simplifies vocabulary/concepts AND condenses the content.

**CRITICAL**: The converted chapter must still read like a book chapter, not a textbook or summary. Keep the narrative flow, just simplified and shortened for the target age group.

**CRITICAL 2**: You MUST hit the target compression ratio (±15% is acceptable). If targeting 5:1, anything below 4:1 is UNACCEPTABLE.

## NON-INTERACTIVE MODE

**Check first:** If the user's initial message contains:
- "Chapter file:" or "Chapter file path:"
- "Grade:" or "Grade level:" or "Target grade:"
- "Compression ratio:" or "ratio:"
- "Output file:" or "Output file path:" or "Save to:"

Then extract these parameters and skip all interactive steps. Proceed directly to Step 2 with the extracted values. DO NOT ask the user any questions - just use the provided parameters and execute the conversion automatically.

## Step 1: Get Requirements (Interactive Mode)

**Only ask these questions if parameters were NOT provided in the initial message.**

Ask the user for:

1. **Chapter file path** (if not provided)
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
4. **Output file path** (where to save the converted chapter)

## Step 2: Execute Conversion Script

Once you have all four parameters (chapter file, grade, ratio, output file), execute the conversion script:

```bash
pnpm exec tsx scripts/kids-chapter.ts <input-file> <grade> <ratio> <output-file>
```

**Example:**
```bash
pnpm exec tsx scripts/kids-chapter.ts books/chapter1.md 5 5 output/kids-chapter1.md
```

The script will:
- Read the entire chapter
- Convert it to the target grade level while condensing
- Automatically validate and adjust if the result is too short or too long
- Save the converted chapter to the specified output file

## Step 3: Monitor Progress

The script provides detailed progress information:

```
📚 Kids Chapter Conversion Script

📖 Input: books/chapter1.md
🎓 Target grade: 5
🎯 Target ratio: 5:1
💾 Output: output/kids-chapter1.md

📖 Reading chapter...

📊 Chapter Analysis:
   Original: 37,584 characters
   Target: 7,517 characters (5:1 ratio)
   Grade level: 5
   Acceptable range: 6,014 - 9,020 chars

🔄 Attempt 1/3:
   Target: 7,517 characters
   Result: 7,645 characters
   ✓ Within acceptable range!

✅ Conversion complete!

📊 Results:
   Original: 37,584 characters
   Converted: 7,645 characters
   Actual ratio: 4.92:1
   Grade level: 5
   Attempts used: 1
   ✓ Within acceptable range (±15%)

📄 Preview (first 500 chars):
   Scientists wanted to know: could a machine learn...

💾 Writing to output/kids-chapter1.md...
✓ Saved successfully!
```

## Step 4: Review and Report

After the script completes:

1. **Report the results** to the user, including:
   - Original length
   - Converted length
   - Actual ratio achieved
   - Target grade level
   - Number of attempts used
   - Preview of the converted text

2. **Verify success:**
   - If ratio is within ±15% of target: Success!
   - If ratio is < (target * 0.75): Warn that conversion wasn't aggressive enough
   - If there were errors: Report them and suggest solutions

3. **Ask if the user is satisfied** or if they want to adjust the grade/ratio and try again

## How the Script Works

The conversion script uses a **single-pass approach** optimized for modern large context windows:

1. **Initial Conversion**: Reads the entire chapter and converts it in one pass
2. **Grade-Level Adaptation**: Adjusts vocabulary, sentence complexity, and concepts for the target grade
3. **Smart Validation**: Checks if result is within ±15% of target length
4. **Auto-Adjustment** (if needed):
   - **Too short**: Expands with more grade-appropriate detail and examples
   - **Too long**: Tightens by removing redundancy while maintaining simplicity
5. **Max 3 attempts**: Ensures quality while preventing infinite loops

### Grade Level Guidelines

The script uses these guidelines for each grade range:

**Grades 1-2 (Ages 6-8):**
- Very simple, common words only
- Sentences of 5-10 words maximum
- Concrete, tangible concepts only
- Familiar comparisons ("as big as a school bus")

**Grades 3-5 (Ages 8-11):**
- Basic vocabulary, up to 3 syllables
- Sentences up to 15 words
- Some abstraction OK if well-explained
- Analogies to familiar things (sports, school, games)

**Grades 6-8 (Ages 11-14):**
- Standard middle school vocabulary
- Full sentence variety
- Abstract concepts acceptable with explanation
- Can discuss cause-and-effect relationships

**Grades 9-12 (Ages 14-18):**
- Full vocabulary range
- Sophisticated sentence structures
- Complex and abstract ideas OK
- Maintains intellectual depth

## Troubleshooting

### Script Not Found
If you get an error that the script doesn't exist:
```bash
# Make sure you're in the project root directory
cd /path/to/book-skills
# Verify script exists
ls scripts/kids-chapter.ts
```

### API Errors
If you get OpenRouter API errors:
- Check that `.env` file exists in project root
- Verify `OPENROUTER_API_KEY` is set correctly
- Ensure the API key is valid (get one at https://openrouter.ai/keys)

### Takes 3 Attempts Every Time
This might indicate the target ratio is too aggressive for the grade level:
- Lower grades need more words to explain concepts simply
- Try a less aggressive ratio (e.g., 4:1 instead of 5:1) for grades 1-5

### Output Quality Issues
If converted text feels too simple or too complex:
- Adjust the grade level target
- Very young grades (1-2) work best with less aggressive ratios

## Example Sessions

### Example 1: Interactive Mode

```
User: convert chapter for kids
You: I'll help convert a chapter to a kid-friendly version.

What's the chapter file path?

User: books/WhyMachinesLearn/chapter3.md
You: What grade level should I target? (1-12)
   - Grades 1-2: Very simple vocabulary, short sentences
   - Grades 3-5: Basic vocabulary, some abstraction OK
   - Grades 6-8: Intermediate vocabulary, more complex ideas
   - Grades 9-12: Advanced vocabulary, abstract concepts

User: 5
You: What compression ratio would you like? (5, 8, 10, or 15) [default: 5]

User: 5
You: Where should I save the converted chapter?

User: output/kids-chapter3.md
You: Perfect! Running the conversion script...

[Execute: pnpm exec tsx scripts/kids-chapter.ts books/WhyMachinesLearn/chapter3.md 5 5 output/kids-chapter3.md]

[Script output appears here]

You: ✓ Conversion complete!

Results:
- Original: 42,156 characters
- Converted: 8,512 characters
- Actual ratio: 4.95:1 ✓
- Grade level: 5
- Attempts: 1

Preview:
"Scientists had a big question: could computers learn things the way kids do? They started by teaching a computer to tell the difference between pictures of cats and dogs..."

The converted chapter has been saved to output/kids-chapter3.md

Is this satisfactory, or would you like to adjust the grade level or ratio?
```

### Example 2: Non-Interactive Mode

```
User: Chapter file: books/Breakneck/02-BuildingBig.md
Grade: 6
Compression ratio: 5
Output file: output/kids-chapter2.md

You: I'll convert that chapter to Grade 6 reading level with a 5:1 ratio.

[Execute: pnpm exec tsx scripts/kids-chapter.ts books/Breakneck/02-BuildingBig.md 6 5 output/kids-chapter2.md]

[Script output appears here]

You: ✓ Conversion complete!

Results:
- Original: 37,584 characters
- Converted: 7,645 characters
- Actual ratio: 4.92:1 ✓
- Grade level: 6
- Attempts: 1

Preview:
"Silicon Valley looks pretty boring from the outside. There are gray office buildings
and regular shopping centers everywhere. But inside those plain buildings, people are
creating technology that's changing the world..."

The converted chapter has been saved to output/kids-chapter2.md
```

## Notes

- The script automatically handles chapters of any size using large context windows (128k+ tokens)
- No manual chunking is needed - the script processes the entire chapter at once
- The single-pass approach ensures seamless narrative flow without stilted transitions
- Lower grade levels may need less aggressive ratios to maintain clarity
- The converted text preserves the storytelling approach, just simplified for the target audience
