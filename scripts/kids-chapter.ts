#!/usr/bin/env tsx
/**
 * Kids Chapter Conversion Script
 *
 * This script converts a book chapter into a kid-friendly version targeting
 * a specific US grade level (1-12). It both simplifies vocabulary/concepts
 * AND condenses the content to a target compression ratio.
 *
 * Usage:
 *   tsx scripts/kids-chapter.ts <input-file> <grade> <ratio> <output-file>
 *
 * Example:
 *   tsx scripts/kids-chapter.ts books/chapter1.md 5 5 output/kids-chapter1.md
 *   (Converts chapter1.md to 5th grade reading level at 5:1 compression)
 */

import { openrouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';
import 'dotenv/config';
import * as fs from 'fs/promises';
import * as path from 'path';

// Configuration
const MAX_ATTEMPTS = 3;
const TARGET_TOLERANCE = 0.4; // ±40% acceptable - kids adaptations need flexibility
const OPENROUTER_MODEL = "google/gemini-2.5-flash";

interface KidsResult {
  originalLength: number;
  convertedLength: number;
  actualRatio: number;
  convertedText: string;
  attempts: number;
  gradeLevel: number;
}

/**
 * Get audience description for grade level
 */
function getAudienceDescription(grade: number): string {
  if (grade <= 5) return "young readers (elementary school)";
  if (grade <= 8) return "middle schoolers";
  return "high schoolers";
}

/**
 * Parse command line arguments
 */
function parseArgs(): { inputFile: string; grade: number; ratio: number; outputFile: string } {
  const args = process.argv.slice(2);

  if (args.length < 4) {
    console.error('Error: Missing required arguments');
    console.error('Usage: tsx scripts/kids-chapter.ts <input-file> <grade> <ratio> <output-file>');
    console.error('Example: tsx scripts/kids-chapter.ts books/chapter1.md 5 5 output/kids-chapter1.md');
    console.error('');
    console.error('Arguments:');
    console.error('  input-file  : Path to the chapter file to convert');
    console.error('  grade       : Target US grade level (1-12)');
    console.error('  ratio       : Compression ratio (e.g., 5 for 5:1)');
    console.error('  output-file : Path for the converted output');
    process.exit(1);
  }

  const [inputFile, gradeStr, ratioStr, outputFile] = args;
  const grade = parseInt(gradeStr, 10);
  const ratio = parseFloat(ratioStr);

  if (isNaN(grade) || grade < 3 || grade > 12) {
    console.error('Error: Grade must be a number between 3 and 12');
    process.exit(1);
  }

  if (isNaN(ratio) || ratio < 1) {
    console.error('Error: Compression ratio must be a number >= 1');
    process.exit(1);
  }

  return { inputFile, grade, ratio, outputFile };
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
 * Create the kids conversion prompt
 */
function createKidsPrompt(targetLength: number, originalLength: number, grade: number, isRetry: boolean = false): string {
  const audience = getAudienceDescription(grade);

  return `Adapt this chapter for ${audience}. Target around ${targetLength} characters (roughly ${Math.round(originalLength/targetLength)}:1 shorter).

Write it like a great kids book author would - engaging, clear, and fun to read. Use simple vocabulary but don't talk down. Keep the story exciting and the characters interesting. Cut the boring parts, keep the good stuff.

Start with: ## Chapter [number] - [title]`;
}

/**
 * Create expansion prompt for too-short results
 */
function createExpansionPrompt(currentLength: number, targetLength: number, originalText: string, grade: number): string {
  return `Too short (${currentLength} chars, need ~${targetLength}). Add back more of the good stuff from the original - exciting moments, interesting details, fun parts.

ORIGINAL:
${originalText}`;
}

/**
 * Create tightening prompt for too-long results
 */
function createTighteningPrompt(currentLength: number, targetLength: number, originalText: string, grade: number): string {
  return `Too long (${currentLength} chars, need ~${targetLength}). Cut it down - remove repetition and boring parts, keep it moving.`;
}

/**
 * Convert the chapter with validation and retry logic
 */
async function convertChapter(
  text: string,
  grade: number,
  ratio: number
): Promise<KidsResult> {
  const originalLength = text.length;
  const targetLength = Math.floor(originalLength / ratio);
  const minAcceptable = Math.floor(targetLength * (1 - TARGET_TOLERANCE));
  const maxAcceptable = Math.floor(targetLength * (1 + TARGET_TOLERANCE));

  console.log(`\n📊 Chapter Analysis:`);
  console.log(`   Original: ${originalLength.toLocaleString()} characters`);
  console.log(`   Target: ${targetLength.toLocaleString()} characters (${ratio}:1 ratio)`);
  console.log(`   Grade level: ${grade}`);
  console.log(`   Acceptable range: ${minAcceptable.toLocaleString()} - ${maxAcceptable.toLocaleString()} chars`);

  let attempt = 0;
  let convertedText = '';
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
        // First attempt: normal conversion
        systemPrompt = createKidsPrompt(currentTargetLength, originalLength, grade);
        userPrompt = `Convert the following chapter to Grade ${grade} reading level, targeting EXACTLY ${currentTargetLength} characters.

ORIGINAL CHAPTER (${originalLength} characters):

${text}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

GRADE ${grade} VERSION (target: ${currentTargetLength} characters):`;
      } else if (convertedText.length < minAcceptable) {
        // Too short: expand it
        console.log(`   ⚠️  Previous result was too short (${convertedText.length} chars)`);
        systemPrompt = createExpansionPrompt(convertedText.length, currentTargetLength, text, grade);
        userPrompt = `CURRENT GRADE ${grade} VERSION (${convertedText.length} characters - TOO SHORT):

${convertedText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EXPANDED GRADE ${grade} VERSION (target: ${currentTargetLength} characters):`;
      } else {
        // Too long: tighten it
        console.log(`   ⚠️  Previous result was too long (${convertedText.length} chars)`);
        systemPrompt = createTighteningPrompt(convertedText.length, currentTargetLength, text, grade);
        userPrompt = `CURRENT GRADE ${grade} VERSION (${convertedText.length} characters - TOO LONG):

${convertedText}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

TIGHTENED GRADE ${grade} VERSION (target: ${currentTargetLength} characters):`;
      }

      const result = await generateText({
        model: openrouter(OPENROUTER_MODEL),
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.1,  // Lower temperature for more precise length control
      });

      convertedText = result.text.trim();
      const convertedLength = convertedText.length;

      console.log(`   Result: ${convertedLength.toLocaleString()} characters`);

      // Check if we're within acceptable range
      if (convertedLength >= minAcceptable && convertedLength <= maxAcceptable) {
        console.log(`   ✓ Within acceptable range!`);
        break;
      }

      // Adjust target for next attempt if needed
      if (convertedLength < minAcceptable) {
        // Was too short, aim slightly higher
        currentTargetLength = Math.floor(targetLength * 1.05);
      } else if (convertedLength > maxAcceptable) {
        // Was too long, aim slightly lower
        currentTargetLength = Math.floor(targetLength * 0.95);
      }

      if (attempt === MAX_ATTEMPTS) {
        console.log(`   ℹ️  Max attempts reached, accepting current result`);
      }

    } catch (error) {
      console.error(`   ❌ Error during conversion:`, error);
      throw error;
    }
  }

  const convertedLength = convertedText.length;
  const actualRatio = originalLength / convertedLength;

  return {
    originalLength,
    convertedLength,
    actualRatio,
    convertedText,
    attempts: attempt,
    gradeLevel: grade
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
  console.log('📚 Kids Chapter Conversion Script\n');

  // Parse arguments
  const { inputFile, grade, ratio, outputFile } = parseArgs();

  console.log(`📖 Input: ${inputFile}`);
  console.log(`🎓 Target grade: ${grade}`);
  console.log(`🎯 Target ratio: ${ratio}:1`);
  console.log(`💾 Output: ${outputFile}`);

  // Read chapter
  console.log('\n📖 Reading chapter...');
  const chapterText = await readChapter(inputFile);

  // Convert chapter
  const result = await convertChapter(chapterText, grade, ratio);

  // Display results
  console.log('\n✅ Conversion complete!\n');
  console.log(`📊 Results:`);
  console.log(`   Original: ${result.originalLength.toLocaleString()} characters`);
  console.log(`   Converted: ${result.convertedLength.toLocaleString()} characters`);
  console.log(`   Actual ratio: ${result.actualRatio.toFixed(2)}:1`);
  console.log(`   Grade level: ${result.gradeLevel}`);
  console.log(`   Attempts used: ${result.attempts}`);

  // Check if we hit target
  const targetRatio = ratio;
  const percentDiff = Math.abs((result.actualRatio - targetRatio) / targetRatio) * 100;

  if (percentDiff <= 15) {
    console.log(`   ✓ Within acceptable range (±15%)`);
  } else if (result.actualRatio < targetRatio * 0.75) {
    console.log(`   ⚠ WARNING: Conversion not aggressive enough!`);
  } else {
    console.log(`   ℹ Outside target range but acceptable`);
  }

  // Preview
  console.log(`\n📄 Preview (first 500 chars):`);
  console.log('   ' + result.convertedText.substring(0, 500).replace(/\n/g, '\n   ') + '...');

  // Write output
  console.log(`\n💾 Writing to ${outputFile}...`);
  await writeOutput(outputFile, result.convertedText);
  console.log('✓ Saved successfully!\n');
}

// Run main function
main().catch(error => {
  console.error('\n❌ Error:', error);
  process.exit(1);
});
