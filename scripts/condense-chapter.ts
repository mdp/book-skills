#!/usr/bin/env tsx
/**
 * Chapter Condensing Script
 * 
 * This script condenses a single book chapter to a target compression ratio
 * using the Vercel AI SDK with a single-pass approach optimized for large
 * context windows.
 * 
 * Usage:
 *   tsx scripts/condense-chapter.ts <input-file> <ratio> <output-file>
 * 
 * Example:
 *   tsx scripts/condense-chapter.ts books/chapter1.md 5 output/condensed-chapter1.md
 */

import { openrouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';
import 'dotenv/config';
import * as fs from 'fs/promises';
import * as path from 'path';

// Configuration
const MAX_ATTEMPTS = 3;
const TARGET_TOLERANCE = 0.2; // ±20% acceptable
const OPENROUTER_MODEL="google/gemini-2.5-flash"
// const OPENROUTER_MODEL="x-ai/grok-4-fast"

interface CondenseResult {
  originalLength: number;
  condensedLength: number;
  actualRatio: number;
  condensedText: string;
  attempts: number;
}

/**
 * Parse command line arguments
 */
function parseArgs(): { inputFile: string; ratio: number; outputFile: string } {
  const args = process.argv.slice(2);
  
  if (args.length < 3) {
    console.error('Error: Missing required arguments');
    console.error('Usage: tsx scripts/condense-chapter.ts <input-file> <ratio> <output-file>');
    console.error('Example: tsx scripts/condense-chapter.ts books/chapter1.md 5 output/condensed-chapter1.md');
    process.exit(1);
  }

  const [inputFile, ratioStr, outputFile] = args;
  const ratio = parseFloat(ratioStr);

  if (isNaN(ratio) || ratio < 1) {
    console.error('Error: Compression ratio must be a number >= 1');
    process.exit(1);
  }

  return { inputFile, ratio, outputFile };
}

/**
 * Read chapter file
 */
async function readChapter(filePath: string): Promise<string> {
  try {
    const content = await fs.readFile(filePath, 'utf-8');
    return content;
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error);
    process.exit(1);
  }
}

/**
 * Calculate paragraph targets for a given length
 */
function calculateParagraphTargets(targetLength: number): { paragraphCount: number; charsPerParagraph: number } {
  // Assume average paragraph is 800-1000 characters
  const avgParagraphLength = 900;
  const paragraphCount = Math.round(targetLength / avgParagraphLength);
  const charsPerParagraph = Math.round(targetLength / paragraphCount);
  
  return { paragraphCount, charsPerParagraph };
}

/**
 * Create the condensation prompt
 */
function createCondensePrompt(targetLength: number, originalLength: number, isRetry: boolean = false): string {
  const tolerance = Math.floor(targetLength * TARGET_TOLERANCE);
  const minTarget = targetLength - tolerance;
  const maxTarget = targetLength + tolerance;
  const { paragraphCount, charsPerParagraph } = calculateParagraphTargets(targetLength);
  
  const basePrompt = `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 PRIMARY OBJECTIVE: LENGTH TARGET
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TARGET LENGTH: ${targetLength} characters (STRICT)
ACCEPTABLE RANGE: ${minTarget} - ${maxTarget} characters
Original length: ${originalLength} characters

📊 STRUCTURAL MATH:
• Aim for approximately ${paragraphCount} paragraphs
• Each paragraph should be roughly ${charsPerParagraph} characters
• Track your character count as you write
• Stop when you approach ${targetLength} characters

This length target is CRITICAL. All other guidelines are secondary to achieving the target character count.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
SECONDARY OBJECTIVE: NARRATIVE QUALITY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

While meeting the length target above, maintain these qualities:

MARKDOWN STRUCTURE:
✓ REQUIRED: Preserve the top-level chapter header in format "## Chapter XX - Chapter Title"
✓ This header must be the very first line of output
✓ Maintain any section subheadings (###, ####) if they aid navigation

STYLE REQUIREMENTS:
✓ Must read like a book chapter, NOT a summary or outline
✓ Use natural narrative flow with engaging prose
✓ Complete paragraphs with smooth transitions
✓ Preserve the author's voice, tone, and writing style
✓ Keep 2-3 concrete examples or anecdotes

WHAT TO KEEP:
• Core narrative arc and thesis
• Best examples that illustrate main points (not all examples)
• Critical data points or research findings
• Essential scene-setting or character development
• Memorable quotes that capture the essence
• Key transitions connecting ideas

WHAT TO CUT AGGRESSIVELY:
• Redundant explanations of the same concept
• Excessive examples (if 5 examples exist, keep only the best 1-2)
• Lengthy tangential anecdotes (condense to 1-2 sentences max)
• Repetitive transitional phrases
• Extended background context that doesn't advance the narrative
• Multiple statistics proving the same point

QUALITY EXAMPLES:
✓ GOOD: "Silicon Valley, despite hosting AI leaders and trillion-dollar companies, feels surprisingly drab. The gray office parks and strip malls offer little hint of the revolutionary technology brewing inside. Flying to Hong Kong revealed a stark contrast..."

✗ BAD: "The chapter discusses Silicon Valley's appearance versus Hong Kong. Three points are made about the contrast."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️  CRITICAL REMINDER
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Your output MUST be ${targetLength} characters (±${tolerance} acceptable).
Monitor your progress: After every 3-4 paragraphs, mentally check if you're on track.
This is a condensation task, not a summary. The result should still read like a book chapter.`;

  if (isRetry) {
    return basePrompt + `\n\n🔴 IMPORTANT: Your previous attempt did not meet the length requirement. Focus more on hitting the exact character count while maintaining quality.`;
  }

  return basePrompt;
}

/**
 * Create expansion prompt for too-short results
 */
function createExpansionPrompt(currentLength: number, targetLength: number, originalText: string): string {
  const needed = targetLength - currentLength;
  const tolerance = Math.floor(targetLength * TARGET_TOLERANCE);
  const { paragraphCount, charsPerParagraph } = calculateParagraphTargets(targetLength);
  
  return `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 LENGTH ADJUSTMENT NEEDED: TOO SHORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CURRENT LENGTH: ${currentLength} characters (TOO SHORT)
TARGET LENGTH: ${targetLength} characters
NEED TO ADD: approximately ${needed} characters

📊 TARGET STRUCTURE:
• Aim for ${paragraphCount} total paragraphs
• Each paragraph roughly ${charsPerParagraph} characters
• Current version is missing substance

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK: EXPAND THE CONDENSED VERSION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Refer to the ORIGINAL CHAPTER below to add back important content.

MARKDOWN STRUCTURE:
✓ REQUIRED: Keep the top-level chapter header "## Chapter XX - Chapter Title" as the first line
✓ Preserve any important section subheadings (###, ####)

WHAT TO ADD BACK:
• More concrete examples and anecdotes from the original
• Additional descriptive passages that enhance understanding
• More complete explanations of key concepts
• Richer, more detailed transitions between sections
• Vivid language and scene-setting where appropriate
• Additional supporting evidence or data points that were cut

CRITICAL RULES:
✓ Use the original chapter as reference for what to add back
✓ Still maintain a condensed style (not going back to full original)
✓ Keep the same narrative structure and flow
✓ Add substance, not filler
✓ Preserve the author's voice
✓ Output must hit ${targetLength} characters (±${tolerance} acceptable)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ORIGINAL CHAPTER (for reference):

${originalText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Output the EXPANDED version that reaches ${targetLength} characters:`;
}

/**
 * Create tightening prompt for too-long results
 */
function createTighteningPrompt(currentLength: number, targetLength: number, originalText: string): string {
  const excess = currentLength - targetLength;
  const tolerance = Math.floor(targetLength * TARGET_TOLERANCE);
  const { paragraphCount, charsPerParagraph } = calculateParagraphTargets(targetLength);
  
  return `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 LENGTH ADJUSTMENT NEEDED: TOO LONG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CURRENT LENGTH: ${currentLength} characters (TOO LONG)
TARGET LENGTH: ${targetLength} characters
NEED TO CUT: approximately ${excess} characters

📊 TARGET STRUCTURE:
• Aim for ${paragraphCount} total paragraphs
• Each paragraph roughly ${charsPerParagraph} characters
• Current version has too much detail

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TASK: TIGHTEN THE CONDENSED VERSION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

You have access to the ORIGINAL CHAPTER below for context on what's essential.

MARKDOWN STRUCTURE:
✓ REQUIRED: Keep the top-level chapter header "## Chapter XX - Chapter Title" as the first line
✓ Preserve any important section subheadings (###, ####)

WHAT TO CUT AGGRESSIVELY:
• Redundant explanations or repetitive points
• Excessive examples (keep only the single best one)
• Verbose transitions that can be shorter
• Any remaining filler or padding
• Secondary details that don't advance the core narrative
• Descriptive passages that aren't crucial

WHAT MUST STAY:
• The core narrative arc
• The absolute best 1-2 examples
• Critical data points
• Essential quotes
• Key transitions (but make them concise)

CRITICAL RULES:
✓ Maintain smooth narrative flow despite cuts
✓ Keep all essential examples and key points
✓ Preserve the author's voice
✓ Don't turn it into bullet points or a summary
✓ The result should still read like a chapter
✓ Output must hit ${targetLength} characters (±${tolerance} acceptable)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ORIGINAL CHAPTER (for reference):

${originalText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Output the TIGHTENED version that reaches ${targetLength} characters:`;
}

/**
 * Condense the chapter with validation and retry logic
 */
async function condenseChapter(
  text: string,
  ratio: number
): Promise<CondenseResult> {
  const originalLength = text.length;
  const targetLength = Math.floor(originalLength / ratio);
  const minAcceptable = Math.floor(targetLength * (1 - TARGET_TOLERANCE));
  const maxAcceptable = Math.floor(targetLength * (1 + TARGET_TOLERANCE));
  
  console.log(`\n📊 Chapter Analysis:`);
  console.log(`   Original: ${originalLength.toLocaleString()} characters`);
  console.log(`   Target: ${targetLength.toLocaleString()} characters (${ratio}:1 ratio)`);
  console.log(`   Acceptable range: ${minAcceptable.toLocaleString()} - ${maxAcceptable.toLocaleString()} chars`);
  
  let attempt = 0;
  let condensedText = '';
  let currentTargetLength = targetLength;
  
  while (attempt < MAX_ATTEMPTS) {
    attempt++;
    const isRetry = attempt > 1;
    
    console.log(`\n🔄 Attempt ${attempt}/${MAX_ATTEMPTS}:`);
    console.log(`   Target: ${currentTargetLength.toLocaleString()} characters`);
    
    try {
      let systemPrompt: string;
      let userPrompt: string;
      
      if (attempt === 1) {
        // First attempt: normal condensation
        systemPrompt = createCondensePrompt(currentTargetLength, originalLength);
        userPrompt = `Condense the following chapter to EXACTLY ${currentTargetLength} characters.

ORIGINAL CHAPTER (${originalLength} characters):

${text}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONDENSED VERSION (target: ${currentTargetLength} characters):`;
      } else if (condensedText.length < minAcceptable) {
        // Too short: expand it
        console.log(`   ⚠️  Previous result was too short (${condensedText.length} chars)`);
        systemPrompt = createExpansionPrompt(condensedText.length, currentTargetLength, text);
        userPrompt = `CURRENT CONDENSED VERSION (${condensedText.length} characters - TOO SHORT):

${condensedText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EXPANDED VERSION (target: ${currentTargetLength} characters):`;
      } else {
        // Too long: tighten it
        console.log(`   ⚠️  Previous result was too long (${condensedText.length} chars)`);
        systemPrompt = createTighteningPrompt(condensedText.length, currentTargetLength, text);
        userPrompt = `CURRENT CONDENSED VERSION (${condensedText.length} characters - TOO LONG):

${condensedText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TIGHTENED VERSION (target: ${currentTargetLength} characters):`;
      }
      
      const result = await generateText({
        model: openrouter(OPENROUTER_MODEL),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.1,  // Lower temperature for more precise length control
      });
      
      condensedText = result.text.trim();
      const condensedLength = condensedText.length;
      
      console.log(`   Result: ${condensedLength.toLocaleString()} characters`);
      
      // Check if we're within acceptable range
      if (condensedLength >= minAcceptable && condensedLength <= maxAcceptable) {
        console.log(`   ✓ Within acceptable range!`);
        break;
      }
      
      // Adjust target for next attempt if needed
      if (condensedLength < minAcceptable) {
        // Was too short, aim slightly higher
        currentTargetLength = Math.floor(targetLength * 1.05);
      } else if (condensedLength > maxAcceptable) {
        // Was too long, aim slightly lower
        currentTargetLength = Math.floor(targetLength * 0.95);
      }
      
      if (attempt === MAX_ATTEMPTS) {
        console.log(`   ℹ️  Max attempts reached, accepting current result`);
      }
      
    } catch (error) {
      console.error(`   ❌ Error during condensation:`, error);
      throw error;
    }
  }
  
  const condensedLength = condensedText.length;
  const actualRatio = originalLength / condensedLength;
  
  return {
    originalLength,
    condensedLength,
    actualRatio,
    condensedText,
    attempts: attempt
  };
}

/**
 * Write output file
 */
async function writeOutput(filePath: string, content: string): Promise<void> {
  try {
    // Ensure directory exists
    const dir = path.dirname(filePath);
    await fs.mkdir(dir, { recursive: true });
    
    // Write file
    await fs.writeFile(filePath, content, 'utf-8');
  } catch (error) {
    console.error(`Error writing file ${filePath}:`, error);
    throw error;
  }
}

/**
 * Main function
 */
async function main() {
  console.log('📚 Chapter Condensing Script\n');
  
  // Parse arguments
  const { inputFile, ratio, outputFile } = parseArgs();
  
  console.log(`📖 Input: ${inputFile}`);
  console.log(`🎯 Target ratio: ${ratio}:1`);
  console.log(`💾 Output: ${outputFile}`);
  
  // Read chapter
  console.log('\n📖 Reading chapter...');
  const chapterText = await readChapter(inputFile);
  
  // Condense chapter
  const result = await condenseChapter(chapterText, ratio);
  
  // Display results
  console.log('\n✅ Condensation complete!\n');
  console.log(`📊 Results:`);
  console.log(`   Original: ${result.originalLength.toLocaleString()} characters`);
  console.log(`   Condensed: ${result.condensedLength.toLocaleString()} characters`);
  console.log(`   Actual ratio: ${result.actualRatio.toFixed(2)}:1`);
  console.log(`   Attempts used: ${result.attempts}`);
  
  // Check if we hit target
  const targetRatio = ratio;
  const percentDiff = Math.abs((result.actualRatio - targetRatio) / targetRatio) * 100;
  
  if (percentDiff <= 15) {
    console.log(`   ✓ Within acceptable range (±15%)`);
  } else if (result.actualRatio < targetRatio * 0.75) {
    console.log(`   ⚠ WARNING: Condensation not aggressive enough!`);
  } else {
    console.log(`   ℹ Outside target range but acceptable`);
  }
  
  // Preview
  console.log(`\n📄 Preview (first 500 chars):`);
  console.log('   ' + result.condensedText.substring(0, 500).replace(/\n/g, '\n   ') + '...');
  
  // Write output
  console.log(`\n💾 Writing to ${outputFile}...`);
  await writeOutput(outputFile, result.condensedText);
  console.log('✓ Saved successfully!\n');
}

// Run main function
main().catch(error => {
  console.error('\n❌ Error:', error);
  process.exit(1);
});
