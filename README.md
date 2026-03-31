# Markdown Notes Manager

A simple CLI tool to manage your Markdown notes with tags, search, and export capabilities.

## Features

- ✅ Create new notes
- ✅ List all notes
- ✅ Search notes by title or content
- ✅ Edit existing notes
- ✅ Delete notes
- ✅ Add tags for organization
- ✅ Export to PDF (optional)

## Installation

```bash
git clone https://github.com/Mo-Elmesery/markdown-notes-manager.git
cd markdown-notes-manager
npm install
```

## Usage

```bash
# Add a new note
node cli.js add "My Note Title" "Note content here"

# List all notes
node cli.js list

# Search notes
node cli.js search "keyword"

# Edit a note
node cli.js edit <id>

# Delete a note
node cli.js delete <id>
```

## License

MIT