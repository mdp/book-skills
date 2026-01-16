---
description: Convert markdown files to epub using pandoc
---

You are helping convert markdown files into an epub book using the system's pandoc tool.

## Your Task

1. **Check for metadata file** - Look for a metadata JSON file (like `book.meta.json` or similar) in the current directory or ask the user if one exists.

2. **Get required metadata** - You need at minimum:
   - Book Title
   - Author Name

   Optional metadata:
   - Publication date
   - Language (default: en)
   - Cover image path
   - Publisher
   - ISBN

3. **If metadata file exists**, read it and extract the information. The metadata file should be JSON format like:
   ```json
   {
     "title": "Book Title",
     "author": "Author Name",
     "date": "2025-01-01",
     "lang": "en",
     "cover-image": "cover.jpg",
   }
   ```

4. **If no metadata file**, ask the user for:
   - Book title (required)
   - Author name (required)
   - Cover image path (optional)
   - Output filename (optional, default: derive from title)

5. **Find all markdown files** - Use Glob to find all .md files that should be included in the book. Ask the user which files to include or if you should include all markdown files in a specific directory.

6. **Sort the files** - Ensure chapters are in the correct order (usually by filename).

7. **Concatenate markdown files** - When combining the markdown files, ensure there is an extra newline at the end of each file to provide proper spacing between chapters. Each file should be followed by two blank lines.

8. **Create a temporary metadata YAML file** with the format:
   ```yaml
   ---
   title: "Book Title"
   author: "Author Name"
   date: "2025-01-01"
   lang: en
   cover-image: cover.jpg
   ---
   ```

9. **Build the pandoc command** with:
   - Combined metadata + all markdown files
   - Table of contents (`--toc`)
   - Chapter level 1 (`--epub-chapter-level=1`)
   - Cover image if provided (`--epub-cover-image`)
   - Output to .epub file

10. **Execute the pandoc command** using the Bash tool.

11. **Report success** - Tell the user:
    - Where the epub was created
    - The file size
    - What was included

## Example Flow

1. Check for existing metadata file
2. If found, read and parse it
3. If not found, ask user for title and author
4. Find all markdown files in the specified directory
5. Create temporary combined file with metadata header + all chapters
6. Run: `pandoc -o "output.epub" combined.md --toc --epub-chapter-level=1 --epub-cover-image=cover.jpg`
7. Report results

## Important Notes

- Check that pandoc is installed first (`which pandoc`)
- Handle file paths with spaces properly (use quotes)
- Clean up any temporary files after completion
- Verify the epub was created successfully
- If pandoc fails, show the error to the user and suggest solutions
