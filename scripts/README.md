# Chapter Condensing Script

A TypeScript script that condenses book chapters to a target compression ratio using the Vercel AI SDK with OpenRouter. Optimized for modern large context windows with a single-pass approach and intelligent validation.

## Features

- **Single-Pass Condensation**: Processes entire chapters at once for seamless narrative flow
- **Smart Validation**: Automatically detects if output is too short/long and adjusts
- **Expansion/Tightening**: If initial attempt misses target, intelligently expands or tightens
- **Quality-Focused Prompts**: Emphasizes narrative readability over mere summarization
- **Progress Tracking**: Shows detailed progress for each attempt

## Prerequisites

1. **OpenRouter API Key**: Get one at https://openrouter.ai/keys
2. **Environment Setup**: Create a `.env` file in the project root:

```bash
OPENROUTER_API_KEY=sk-or-v1-your-key-here
```

3. **Dependencies**: Already installed via `pnpm install`

## Usage

### Basic Command

```bash
tsx scripts/condense-chapter.ts <input-file> <ratio> <output-file>
```

### Parameters

- `<input-file>`: Path to the chapter file to condense
- `<ratio>`: Compression ratio (e.g., 5 for 5:1, keeps 20%)
- `<output-file>`: Path where the condensed chapter will be saved

### Examples

#### Example 1: Standard Condensation (5:1)
```bash
tsx scripts/condense-chapter.ts test-chapters/01-introduction.md 5 output/condensed-intro.md
```

This will condense the chapter to approximately 20% of its original length.

#### Example 2: Aggressive Condensation (8:1)
```bash
tsx scripts/condense-chapter.ts books/chapter2.md 8 output/chapter2-condensed.md
```

This will condense the chapter to approximately 12.5% of its original length.

#### Example 3: Extreme Condensation (15:1)
```bash
tsx scripts/condense-chapter.ts books/long-chapter.md 15 output/short-chapter.md
```

This will condense the chapter to approximately 6.7% of its original length.

## Compression Ratios

Recommended ratios:

- **5:1** - Standard (keeps 20%) - Recommended for most books
- **8:1** - Aggressive (keeps 12.5%) - For very verbose books
- **10:1** - Heavy (keeps 10%) - For extremely redundant content
- **15:1** - Extreme (keeps 6.7%) - For maximum compression

## How It Works

### Single-Pass Approach

The script uses a streamlined single-pass approach optimized for modern large context windows (128k+ tokens):

1. **Initial Condensation**: Reads the entire chapter and condenses it in one pass
2. **Validation**: Checks if result is within ±15% of target length
3. **Adjustment** (if needed):
   - **Too short**: Expands with more detail, examples, and transitions
   - **Too long**: Tightens by removing redundancy
4. **Max 3 attempts**: Ensures quality while preventing infinite loops

### Why Single-Pass?

- **Better Flow**: Model sees the entire chapter context, maintaining natural transitions
- **Faster**: 1-3 API calls instead of 10-15 with chunking
- **Simpler**: No artificial chunk boundaries that create stilted wording
- **Better Results**: Holistic understanding leads to better decisions about what to keep/cut

## Output

The script provides detailed progress information:

```
📚 Chapter Condensing Script

📖 Input: test-chapters/01-introduction.md
🎯 Target ratio: 5:1
💾 Output: output/condensed-intro.md

📖 Reading chapter...

📊 Chapter Analysis:
   Original: 37,584 characters
   Target: 7,517 characters (5:1 ratio)
   Acceptable range: 6,389 - 8,645 chars

🔄 Attempt 1/3:
   Target: 7,517 characters
   Result: 6,892 characters
   ⚠️  Previous result was too short (6,892 chars)

🔄 Attempt 2/3:
   Target: 7,893 characters
   Result: 7,645 characters
   ✓ Within acceptable range!

✅ Condensation complete!

📊 Results:
   Original: 37,584 characters
   Condensed: 7,645 characters
   Actual ratio: 4.92:1
   Attempts used: 2
   ✓ Within acceptable range (±15%)

📄 Preview (first 500 chars):
   Silicon Valley, despite hosting AI leaders and trillion-dollar
   companies, feels surprisingly drab. The gray office parks and
   strip malls offer little hint of the revolutionary technology...

💾 Writing to output/condensed-intro.md...
✓ Saved successfully!
```

## Integration with Orchestrating Agent

This script is designed to be called by an orchestrating agent:

```typescript
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

async function condenseChapter(inputFile: string, ratio: number, outputFile: string) {
  const command = `tsx scripts/condense-chapter.ts "${inputFile}" ${ratio} "${outputFile}"`;
  const { stdout, stderr } = await execAsync(command);
  return { stdout, stderr };
}

// Usage
await condenseChapter('books/chapter1.md', 5, 'output/chapter1-condensed.md');
```

## Configuration

You can modify these constants in the script:

```typescript
const MAX_ATTEMPTS = 3;           // Maximum condensation attempts
const TARGET_TOLERANCE = 0.15;    // ±15% acceptable variance
```

## Quality Features

### Anti-Lazy Model Protection

The script includes multiple safeguards against models that condense too aggressively:

1. **Explicit Content Requirements**: Prompts specify minimum examples, quotes, and structure
2. **Style Guidelines**: Good vs. bad examples show what proper condensation looks like
3. **Automatic Expansion**: If result is too short, automatically expands with more detail
4. **Iterative Refinement**: Up to 3 attempts to hit the target range

### Prompt Quality

The prompts emphasize:
- Maintaining narrative voice and flow
- Including concrete examples (not just abstracts)
- Preserving author's style
- Creating a condensed **chapter**, not a summary

Example of good condensation from the prompts:

> ✓ GOOD: "When discussing bias, the author describes how facial recognition systems failed to identify darker skin tones, leading to wrongful arrests in Detroit. This concrete example illustrates how algorithmic bias isn't just theoretical—it has real-world consequences."
>
> ✗ BAD: "The author discusses AI bias and gives examples of facial recognition problems."

## Error Handling

The script handles various error scenarios:

- Missing or invalid arguments
- File not found
- Invalid compression ratio
- API errors (with detailed error messages)
- File write errors
- Automatic retry on length validation failures

All errors are logged with descriptive messages.

## Tips for Best Results

1. **Choose the Right Ratio**: Start with 5:1 for most books
2. **Test on a Single Chapter**: Before processing an entire book
3. **Check the Preview**: Review the preview output to ensure quality
4. **Monitor Attempts**: If it takes 3 attempts, the ratio might be too aggressive
5. **Adjust as Needed**: If results aren't satisfactory, try a different ratio

## Model Used

The script uses OpenAI's `gpt-4o` model via OpenRouter:
- Model: `openai/gpt-4o` through OpenRouter
- Temperature: 0.3 (for consistent, focused outputs)
- Large context window support (128k tokens = ~500k characters)
- Optimized prompts for book condensation

## Cost Considerations

Since this uses the OpenRouter API (which routes to OpenAI):
- Typical chapter: 1-3 API calls
- Cost depends on chapter length and compression difficulty
- Monitor your OpenRouter usage dashboard at https://openrouter.ai/activity

The single-pass approach is significantly more cost-effective than chunking strategies, typically using 1/5 to 1/10 of the API calls.

## Troubleshooting

### "Condensation not aggressive enough" Warning
If you see this warning, try:
- Increasing the compression ratio
- Check if the chapter has unique, essential content that can't be compressed more

### Takes 3 Attempts Every Time
This might indicate:
- The model is struggling with the target ratio
- Try a less aggressive ratio (e.g., 5:1 instead of 10:1)

### TypeScript Errors
Make sure dependencies are installed:
```bash
pnpm install
```

### API Errors
Check your `.env` file has a valid `OPENROUTER_API_KEY`

### Output Quality Issues
If condensed text feels like a summary rather than a chapter:
- The model may be condensing too aggressively
- Try a less aggressive ratio
- Consider using a different model via OpenRouter

## License

Part of the book-skills project.
