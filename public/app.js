class NotesManager {
    constructor() {
        this.apiBase = '/api/notes';
        this.notesList = document.getElementById('notesList');
        this.noteForm = document.getElementById('noteForm');
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        
        this.init();
    }

    init() {
        this.loadNotes();
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.noteForm.addEventListener('submit', (e) => this.handleAddNote(e));
        this.searchBtn.addEventListener('click', () => this.searchNotes());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.searchNotes();
        });
    }

    async loadNotes() {
        try {
            this.notesList.innerHTML = '<div class="loading">Loading notes...</div>';
            const response = await fetch(this.apiBase);
            const notes = await response.json();
            this.renderNotes(notes);
        } catch (error) {
            this.notesList.innerHTML = '<div class="empty-state"><p>Failed to load notes. Make sure the server is running.</p></div>';
            console.error('Error loading notes:', error);
        }
    }

    renderNotes(notes) {
        if (notes.length === 0) {
            this.notesList.innerHTML = '<div class="empty-state"><p>No notes yet. Add your first note above!</p></div>';
            return;
        }

        this.notesList.innerHTML = notes.map(note => this.createNoteCard(note)).join('');
    }

    createNoteCard(note) {
        const tagsHtml = note.tags.length > 0 
            ? `<div class="tags">${note.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')}</div>`
            : '<div class="tags"><span class="tag">No tags</span></div>';

        return `
            <div class="note-card" data-id="${note.id}">
                <div class="note-header">
                    <h3 class="note-title">${this.escapeHtml(note.title)}</h3>
                </div>
                <div class="note-content">${this.escapeHtml(note.content)}</div>
                <div class="note-meta">
                    ${tagsHtml}
                    <span class="created-at" title="${new Date(note.createdAt).toLocaleString()}">
                        📅 ${this.formatDate(note.createdAt)}
                    </span>
                </div>
                <div class="note-actions">
                    <button class="btn btn-edit" onclick="notesManager.editNote('${note.id}')">✏️ Edit</button>
                    <button class="btn btn-delete" onclick="notesManager.deleteNote('${note.id}')">🗑️ Delete</button>
                </div>
            </div>
        `;
    }

    async handleAddNote(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value.trim();
        const content = document.getElementById('content').value.trim();
        const tagsInput = document.getElementById('tags').value.trim();
        const tags = tagsInput.split(',').map(t => t.trim()).filter(t => t);

        if (!title || !content) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            const response = await fetch(this.apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content, tags })
            });

            if (response.ok) {
                this.noteForm.reset();
                this.loadNotes();
                alert('✅ Note added successfully!');
            } else {
                const error = await response.json();
                alert(`❌ Failed to add note: ${error.error}`);
            }
        } catch (error) {
            alert(`❌ Error: ${error.message}`);
        }
    }

    async searchNotes() {
        const keyword = this.searchInput.value.trim();
        if (!keyword) {
            this.loadNotes();
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/search?keyword=${encodeURIComponent(keyword)}`);
            const notes = await response.json();
            this.renderNotes(notes);
        } catch (error) {
            alert(`❌ Search failed: ${error.message}`);
        }
    }

    async deleteNote(id) {
        if (!confirm('Are you sure you want to delete this note?')) return;

        try {
            const response = await fetch(`${this.apiBase}/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadNotes();
                alert('✅ Note deleted successfully!');
            } else {
                alert('❌ Failed to delete note');
            }
        } catch (error) {
            alert(`❌ Error: ${error.message}`);
        }
    }

    editNote(id) {
        alert('Edit functionality coming soon! For now, delete and recreate the note.');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}

// Initialize when DOM is ready
let notesManager;
document.addEventListener('DOMContentLoaded', () => {
    notesManager = new NotesManager();
});
