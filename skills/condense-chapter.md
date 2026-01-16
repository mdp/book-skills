---
description: Condense a single chapter to a target compression ratio using the chapter condensing script
---

You are helping condense a single book chapter to a target compression ratio while maintaining readability.

**CRITICAL**: The condensed chapter must read like a book chapter, not a summary. Use natural narrative flow, engaging prose, complete paragraphs - just shorter with redundancy removed.

**CRITICAL 2**: You MUST hit the target compression ratio (±15% is acceptable). If targeting 5:1, anything below 4:1 is UNACCEPTABLE.

## NON-INTERACTIVE MODE

**Check first:** If the user's initial message contains:
- "Chapter file:" or "Chapter file path:"
- "Compression ratio:" or "ratio:"
- "Output file:" or "Output file path:" or "Save to:"

Then extract these parameters and skip all interactive steps. Proceed directly to Step 2 with the extracted values. DO NOT ask the user any questions - just use the provided parameters and execute the condensation automatically.

## Step 1: Get Requirements (Interactive Mode)

**Only ask these questions if parameters were NOT provided in the initial message.**

Ask the user for:

1. **Chapter file path** (if not provided)
2. **Compression ratio** (suggest 5:1 as default)
   - 5:1 = Standard (keeps 20%) - recommended
   - 8:1 = Aggressive (keeps 12.5%)
   - 10:1 = Heavy (keeps 10%)
   - 15:1 = Extreme (keeps 6.7%)
3. **Output file path** (where to save the condensed chapter)

## Step 2: Execute Condensation Script

Once you have all three parameters (chapter file, ratio, output file), execute the condensation script:

```bash
pnpm exec tsx scripts/condense-chapter.ts <input-file> <ratio> <output-file>
```

**Example:**
```bash
pnpm exec tsx scripts/condense-chapter.ts books/chapter1.md 5 output/condensed-chapter1.md
```

The script will:
- Read the entire chapter
- Condense it using a single-pass approach optimized for large context windows
- Automatically validate and adjust if the result is too short or too long
- Save the condensed chapter to the specified output file

## Step 3: Monitor Progress

The script provides detailed progress information:

```
📚 Chapter Condensing Script

📖 Input: books/chapter1.md
🎯 Target ratio: 5:1
💾 Output: output/condensed-chapter1.md

📖 Reading chapter...

📊 Chapter Analysis:
   Original: 37,584 characters
   Target: 7,517 characters (5:1 ratio)
   Acceptable range: 6,389 - 8,645 chars

🔄 Attempt 1/3:
   Target: 7,517 characters
   Result: 7,645 characters
   ✓ Within acceptable range!

✅ Condensation complete!

📊 Results:
   Original: 37,584 characters
   Condensed: 7,645 characters
   Actual ratio: 4.92:1
   Attempts used: 1
   ✓ Within acceptable range (±15%)

📄 Preview (first 500 chars):
   Silicon Valley, despite hosting AI leaders...

💾 Writing to output/condensed-chapter1.md...
✓ Saved successfully!
```

## Step 4: Review and Report

After the script completes:

1. **Report the results** to the user, including:
   - Original length
   - Condensed length
   - Actual ratio achieved
   - Number of attempts used
   - Preview of the condensed text

2. **Verify success:**
   - If ratio is within ±15% of target: Success! ✓
   - If ratio is < (target * 0.75): Warn that condensation wasn't aggressive enough
   - If there were errors: Report them and suggest solutions

3. **Ask if the user is satisfied** or if they want to adjust the ratio and try again

## How the Script Works

The condensation script uses a **single-pass approach** optimized for modern large context windows:

1. **Initial Condensation**: Reads the entire chapter and condenses it in one pass
2. **Smart Validation**: Checks if result is within ±15% of target length
3. **Auto-Adjustment** (if needed):
   - **Too short**: Expands with more detail, examples, and transitions
   - **Too long**: Tightens by removing redundancy
4. **Max 3 attempts**: Ensures quality while preventing infinite loops

### Why Single-Pass?

- **Better Flow**: Model sees the entire chapter context, maintaining natural transitions
- **Faster**: 1-3 API calls instead of 10-15 with chunking
- **No Stilted Wording**: No artificial chunk boundaries that create awkward transitions
- **Better Results**: Holistic understanding leads to better decisions about what to keep/cut

## Quality Features

The script includes multiple safeguards against lazy condensation:

1. **Explicit Content Requirements**: Prompts specify minimum examples, quotes, and structure
2. **Style Guidelines**: Good vs. bad examples show what proper condensation looks like
3. **Automatic Expansion**: If result is too short, automatically expands with more detail
4. **Iterative Refinement**: Up to 3 attempts to hit the target range

## Troubleshooting

### Script Not Found
If you get an error that the script doesn't exist:
```bash
# Make sure you're in the project root directory
cd /path/to/book-skills
# Verify script exists
ls scripts/condense-chapter.ts
```

### API Errors
If you get OpenRouter API errors:
- Check that `.env` file exists in project root
- Verify `OPENROUTER_API_KEY` is set correctly
- Ensure the API key is valid (get one at https://openrouter.ai/keys)

### Takes 3 Attempts Every Time
This might indicate the target ratio is too aggressive:
- Try a less aggressive ratio (e.g., 5:1 instead of 10:1)
- The model may be struggling with the compression level

### Output Quality Issues
If condensed text feels like a summary rather than a chapter:
- The ratio may be too aggressive
- Try a less aggressive ratio (e.g., 5:1 instead of 8:1)

## Example Sessions

### Example 1: Interactive Mode

```
User: condense chapter
You: I'll help condense a chapter using our condensation script.

What's the chapter file path?

User: books/DeepWork/chapter3.md
You: What compression ratio would you like? (5, 8, 10, or 15) [default: 5]
   - 5:1 = Standard (keeps 20%) - recommended
   - 8:1 = Aggressive (keeps 12.5%)
   - 10:1 = Heavy (keeps 10%)
   - 15:1 = Extreme (keeps 6.7%)

User: 5
You: Where should I save the condensed chapter?

User: output/condensed-chapter3.md
You: Perfect! Running the condensation script...

[Execute: pnpm exec tsx scripts/condense-chapter.ts books/DeepWork/chapter3.md 5 output/condensed-chapter3.md]

[Script output appears here]

You: ✓ Condensation complete!

Results:
- Original: 6,234 characters
- Condensed: 1,289 characters  
- Actual ratio: 4.84:1 ✓
- Attempts: 1

Preview:
"Deep work requires deliberate practice in focused environments..."

The condensed chapter has been saved to output/condensed-chapter3.md

Is this satisfactory, or would you like to adjust the ratio?
```

### Example 2: Non-Interactive Mode

```
User: Chapter file: books/Breakneck/02-BuildingBig.md
Compression ratio: 5
Output file: output/condensed-chapter2.md

You: I'll condense that chapter for you using a 5:1 ratio.

[Execute: pnpm exec tsx scripts/condense-chapter.ts books/Breakneck/02-BuildingBig.md 5 output/condensed-chapter2.md]

[Script output appears here]

You: ✓ Condensation complete!

Results:
- Original: 37,584 characters
- Condensed: 7,645 characters
- Actual ratio: 4.92:1 ✓
- Attempts: 1

Preview:
"Silicon Valley, despite hosting AI leaders and trillion-dollar companies, 
feels surprisingly drab. The gray office parks and strip malls offer little 
hint of the revolutionary technology brewing inside..."

The condensed chapter has been saved to output/condensed-chapter2.md
```

## Notes

- The script automatically handles chapters of any size using large context windows (128k+ tokens)
- No manual chunking is needed - the script processes the entire chapter at once
- The single-pass approach ensures seamless narrative flow without stilted transitions
- The script uses OpenRouter with OpenAI's GPT-4o model for high-quality condensation
