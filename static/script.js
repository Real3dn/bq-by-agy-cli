document.addEventListener('DOMContentLoaded', () => {
    const refreshBtn = document.getElementById('refresh-btn');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const notesContainer = document.getElementById('notes-container');

    const fetchNotes = async () => {
        // UI updates
        refreshBtn.classList.add('loading');
        refreshBtn.disabled = true;
        
        if (notesContainer.children.length === 0) {
            loader.style.display = 'flex';
        }
        
        errorMessage.style.display = 'none';

        try {
            const response = await fetch('/api/release-notes');
            const data = await response.json();

            if (data.status === 'success') {
                renderNotes(data.data);
            } else {
                throw new Error(data.message || 'Failed to fetch release notes.');
            }
        } catch (error) {
            errorMessage.textContent = `Error: ${error.message}`;
            errorMessage.style.display = 'block';
        } finally {
            refreshBtn.classList.remove('loading');
            refreshBtn.disabled = false;
            loader.style.display = 'none';
        }
    };

    const renderNotes = (notes) => {
        notesContainer.innerHTML = '';
        
        if (notes.length === 0) {
            notesContainer.innerHTML = '<p style="text-align:center;color:var(--text-secondary)">No release notes found.</p>';
            return;
        }

        notes.forEach(note => {
            const card = document.createElement('div');
            card.className = 'note-card';

            const date = new Date(note.updated).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

            // Extract text from HTML content for the tweet
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = note.title;
            const plainTitle = tempDiv.textContent || tempDiv.innerText || "";
            
            const tweetText = encodeURIComponent(`Check out this BigQuery update: ${plainTitle}`);
            const tweetUrl = `https://twitter.com/intent/tweet?text=${tweetText}&url=${encodeURIComponent(note.link)}`;

            card.innerHTML = `
                <div class="note-header">
                    <div>
                        <h2 class="note-title">${note.title}</h2>
                        <div class="note-date"><i class="fa-regular fa-calendar"></i> ${date}</div>
                    </div>
                    <a href="${tweetUrl}" target="_blank" rel="noopener noreferrer" class="tweet-btn" title="Tweet this update">
                        <i class="fa-brands fa-twitter"></i> Tweet
                    </a>
                </div>
                <div class="note-content">
                    ${note.content}
                </div>
            `;
            notesContainer.appendChild(card);
        });
    };

    // Initial fetch
    fetchNotes();

    // Setup refresh button
    refreshBtn.addEventListener('click', fetchNotes);
});
