const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const NOTES_DIR = path.join(__dirname, 'notes');
const INDEX_FILE = path.join(__dirname, 'notes.json');

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Ensure notes directory exists
if (!fs.existsSync(NOTES_DIR)) {
  fs.mkdirSync(NOTES_DIR, { recursive: true });
}

// Load notes index
function loadNotes() {
  if (fs.existsSync(INDEX_FILE)) {
    return JSON.parse(fs.readFileSync(INDEX_FILE, 'utf8'));
  }
  return [];
}

// Save notes index
function saveNotes(notes) {
  fs.writeFileSync(INDEX_FILE, JSON.stringify(notes, null, 2));
}

// Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// API Routes

// Get all notes
app.get('/api/notes', (req, res) => {
  try {
    const notes = loadNotes();
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load notes' });
  }
});

// Add a new note
app.post('/api/notes', (req, res) => {
  try {
    const { title, content, tags = [] } = req.body;
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const notes = loadNotes();
    const note = {
      id: generateId(),
      title,
      content,
      tags: Array.isArray(tags) ? tags : (tags || '').split(',').map(t => t.trim()),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    notes.push(note);
    saveNotes(notes);

    // Save content to file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    fs.writeFileSync(noteFile, `# ${title}\n\n${content}\n\n**Tags:** ${note.tags.join(', ')}\n**Created:** ${note.createdAt}`);

    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create note' });
  }
});

// Search notes
app.get('/api/notes/search', (req, res) => {
  try {
    const { keyword } = req.query;
    if (!keyword) {
      return res.status(400).json({ error: 'Search keyword is required' });
    }

    const notes = loadNotes();
    const results = notes.filter(note =>
      note.title.toLowerCase().includes(keyword.toLowerCase()) ||
      note.content.toLowerCase().includes(keyword.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
    );

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search notes' });
  }
});

// Edit a note
app.put('/api/notes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;
    const notes = loadNotes();
    const noteIndex = notes.findIndex(n => n.id === id);

    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = notes[noteIndex];
    if (title) note.title = title;
    if (content) note.content = content;
    if (tags !== undefined) note.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    note.updatedAt = new Date().toISOString();
    saveNotes(notes);

    // Update file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    fs.writeFileSync(noteFile, `# ${note.title}\n\n${note.content}\n\n**Tags:** ${note.tags.join(', ')}\n**Created:** ${note.createdAt}\n**Updated:** ${note.updatedAt}`);

    res.json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update note' });
  }
});

// Delete a note
app.delete('/api/notes/:id', (req, res) => {
  try {
    const { id } = req.params;
    const notes = loadNotes();
    const noteIndex = notes.findIndex(n => n.id === id);

    if (noteIndex === -1) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const note = notes[noteIndex];
    notes.splice(noteIndex, 1);
    saveNotes(notes);

    // Delete file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    if (fs.existsSync(noteFile)) {
      fs.unlinkSync(noteFile);
    }

    res.json({ message: 'Note deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

app.listen(PORT, () => {
  console.log(`📝 Markdown Notes Manager API running on http://localhost:${PORT}`);
});
