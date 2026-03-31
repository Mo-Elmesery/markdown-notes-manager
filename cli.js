#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { program } = require('commander');

const NOTES_DIR = path.join(__dirname, 'notes');
const INDEX_FILE = path.join(__dirname, 'notes.json');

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

// Add a new note
program
  .command('add')
  .argument('<title>', 'Note title')
  .argument('<content>', 'Note content')
  .option('-t, --tags <tags>', 'Comma-separated tags')
  .action((title, content, options) => {
    const notes = loadNotes();
    const note = {
      id: generateId(),
      title,
      content,
      tags: options.tags ? options.tags.split(',').map(t => t.trim()) : [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    notes.push(note);
    saveNotes(notes);
    
    // Save content to file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    fs.writeFileSync(noteFile, `# ${title}\n\n${content}\n\n**Tags:** ${note.tags.join(', ')}\n**Created:** ${note.createdAt}`);
    
    console.log(`✅ Note added: ${title} (ID: ${note.id})`);
  });

// List all notes
program
  .command('list')
  .action(() => {
    const notes = loadNotes();
    if (notes.length === 0) {
      console.log('📝 No notes found.');
      return;
    }
    console.log('\n📝 Your Notes:');
    console.log('-'.repeat(50));
    notes.forEach(note => {
      console.log(`ID: ${note.id}`);
      console.log(`Title: ${note.title}`);
      console.log(`Tags: ${note.tags.join(', ') || 'None'}`);
      console.log(`Created: ${note.createdAt}`);
      console.log('-'.repeat(50));
    });
  });

// Search notes
program
  .command('search')
  .argument('<keyword>', 'Search keyword')
  .action((keyword) => {
    const notes = loadNotes();
    const results = notes.filter(note => 
      note.title.toLowerCase().includes(keyword.toLowerCase()) || 
      note.content.toLowerCase().includes(keyword.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
    );
    
    if (results.length === 0) {
      console.log(`❌ No notes found for "${keyword}".`);
      return;
    }
    
    console.log(`🔍 Found ${results.length} note(s) for "${keyword}":`);
    console.log('-'.repeat(50));
    results.forEach(note => {
      console.log(`ID: ${note.id}`);
      console.log(`Title: ${note.title}`);
      console.log(`Tags: ${note.tags.join(', ') || 'None'}`);
      console.log('-'.repeat(50));
    });
  });

// Edit a note
program
  .command('edit')
  .argument('<id>', 'Note ID')
  .option('-t, --title <title>', 'New title')
  .option('-c, --content <content>', 'New content')
  .option('-tg, --tags <tags>', 'New tags (comma-separated)')
  .action((id, options) => {
    const notes = loadNotes();
    const noteIndex = notes.findIndex(n => n.id === id);
    
    if (noteIndex === -1) {
      console.log(`❌ Note with ID "${id}" not found.`);
      return;
    }
    
    const note = notes[noteIndex];
    
    if (options.title) note.title = options.title;
    if (options.content) note.content = options.content;
    if (options.tags) note.tags = options.tags.split(',').map(t => t.trim());
    
    note.updatedAt = new Date().toISOString();
    saveNotes(notes);
    
    // Update file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    fs.writeFileSync(noteFile, `# ${note.title}\n\n${note.content}\n\n**Tags:** ${note.tags.join(', ')}\n**Created:** ${note.createdAt}\n**Updated:** ${note.updatedAt}`);
    
    console.log(`✅ Note updated: ${note.title}`);
  });

// Delete a note
program
  .command('delete')
  .argument('<id>', 'Note ID')
  .action((id) => {
    const notes = loadNotes();
    const noteIndex = notes.findIndex(n => n.id === id);
    
    if (noteIndex === -1) {
      console.log(`❌ Note with ID "${id}" not found.`);
      return;
    }
    
    const note = notes[noteIndex];
    notes.splice(noteIndex, 1);
    saveNotes(notes);
    
    // Delete file
    const noteFile = path.join(NOTES_DIR, `${note.id}.md`);
    if (fs.existsSync(noteFile)) {
      fs.unlinkSync(noteFile);
    }
    
    console.log(`✅ Note deleted: ${note.title}`);
  });

program.parse();