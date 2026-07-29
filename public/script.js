const API_URL = '/notes';
const noteForm = document.getElementById('note-form');
const notesList = document.getElementById('notes-list');
const titleInput = document.getElementById('note-title');
const contentInput = document.getElementById('note-content');
const idInput = document.getElementById('note-id');
const cancelBtn = document.getElementById('cancel-btn');
const saveBtn = document.getElementById('save-btn');

// Fetch and display notes
async function fetchNotes() {
    try {
        const response = await fetch(API_URL);
        const notes = await response.json();
        renderNotes(notes);
    } catch (error) {
        console.error('Error fetching notes:', error);
    }
}

function renderNotes(notes) {
    notesList.innerHTML = '';
    
    if (!Array.isArray(notes) || notes.length === 0) {
        notesList.innerHTML = '<p style="color: var(--text-muted);">No notes yet. Create one above.</p>';
        return;
    }

    notes.forEach(note => {
        const noteEl = document.createElement('div');
        noteEl.className = 'note-card';
        noteEl.innerHTML = `
            <h3>${escapeHTML(note.title)}</h3>
            <p>${escapeHTML(note.content)}</p>
            <div class="note-actions">
                <button class="btn-edit" onclick="editNote('${note._id}', '${escapeQuotes(note.title)}', '${escapeQuotes(note.content)}')">Edit</button>
                <button class="btn-delete" onclick="deleteNote('${note._id}')">Delete</button>
            </div>
        `;
        notesList.appendChild(noteEl);
    });
}

// Handle form submission (Create or Update)
noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = idInput.value;
    const title = titleInput.value;
    const content = contentInput.value;

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_URL}/${id}` : API_URL;

    try {
        await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, content })
        });
        
        resetForm();
        fetchNotes();
    } catch (error) {
        console.error('Error saving note:', error);
    }
});

// Edit note (populate form)
window.editNote = (id, title, content) => {
    idInput.value = id;
    titleInput.value = title;
    contentInput.value = content;
    saveBtn.textContent = 'Update Note';
    cancelBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Delete note
window.deleteNote = async (id) => {
    if (!confirm('Are you sure you want to delete this note?')) return;
    
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        fetchNotes();
    } catch (error) {
        console.error('Error deleting note:', error);
    }
};

// Cancel edit
cancelBtn.addEventListener('click', resetForm);

function resetForm() {
    idInput.value = '';
    titleInput.value = '';
    contentInput.value = '';
    saveBtn.textContent = 'Save Note';
    cancelBtn.classList.add('hidden');
}

// Utility to prevent XSS
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function escapeQuotes(str) {
    if (!str) return '';
    return str.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// Initial fetch
fetchNotes();
