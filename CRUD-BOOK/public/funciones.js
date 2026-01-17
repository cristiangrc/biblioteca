

        let books = [];
        let editingBookId = null;
        let bookToDeleteId = null;
        let currentRating = 0;

        // Elementos del DOM
        const bookForm = document.getElementById('bookForm');
        const booksGrid = document.getElementById('books-grid');
        const emptyState = document.getElementById('empty-state');
        const deleteModal = document.getElementById('deleteModal');
        const modalClose = document.getElementById('modal-close');
        const modalCancel = document.getElementById('modal-cancel');
        const modalConfirm = document.getElementById('modal-confirm');
        const bookToDeleteTitle = document.getElementById('book-to-delete-title');
        const stars = document.querySelectorAll('.star');
        const ratingInput = document.getElementById('calificacion');

        // Configurar sistema de estrellas
        stars.forEach(star => {
            star.addEventListener('click', () => {
                const value = parseInt(star.dataset.value);
                currentRating = value;
                ratingInput.value = value;
                
                stars.forEach((s, index) => {
                    if (index < value) {
                        s.classList.add('active');
                    } else {
                        s.classList.remove('active');
                    }
                });
            });
        });

        
        document.addEventListener('DOMContentLoaded', loadBooks);

        // Manejar envío del formulario
        bookForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const bookData = {
                titulo: document.getElementById('titulo').value.trim(),
                autor: document.getElementById('autor').value.trim(),
                isbn: document.getElementById('isbn').value.trim(),
                calificacion: parseInt(ratingInput.value),
                notas: document.getElementById('notas').value.trim()
            };

            try {
                if (editingBookId) {
                    // Actualizar libro existente
                    await fetch(`/api/libros/${editingBookId}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(bookData)
                    });
                    showToast('Libro actualizado correctamente', 'success');
                } else {
                    // Crear nuevo libro
                    const response = await fetch('/api/libros', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(bookData)
                    });
                    
                    if (response.ok) {
                        showToast('Libro agregado a la biblioteca', 'success');
                    }
                }

                loadBooks();
                resetForm();
                
            } catch (error) {
                console.error('Error:', error);
                showToast('Error al guardar el libro', 'error');
            }
        });

        // Cancelar edición
        document.getElementById('cancel-btn').addEventListener('click', resetForm);

        // Manejar modal de eliminación
        modalClose.addEventListener('click', closeModal);
        modalCancel.addEventListener('click', closeModal);
        
        modalConfirm.addEventListener('click', async () => {
            if (bookToDeleteId) {
                try {
                    const response = await fetch(`/api/libros/${bookToDeleteId}`, {
                        method: 'DELETE'
                    });

                    const data = await response.json();
                    
                    if (data.success) {
                        showToast('Libro eliminado correctamente', 'success');
                        loadBooks();
                    } else {
                        showToast('Error al eliminar el libro', 'error');
                    }
                } catch (error) {
                    console.error('Error:', error);
                    showToast('Error al eliminar el libro', 'error');
                }
                
                closeModal();
            }
        });

        // Funciones principales
        async function loadBooks() {
            try {
                const response = await fetch('/api/libros');
                books = await response.json();
                
                updateStats();
                renderBooks();
                
            } catch (error) {
                console.error('Error cargando libros:', error);
                booksGrid.innerHTML = `
                    <div class="empty-state">
                        <h3 class="empty-title">Error al cargar la biblioteca</h3>
                        <p class="empty-description">Por favor, intenta de nuevo más tarde</p>
                    </div>
                `;
            }
        }

        function updateStats() {
            // Actualizar estadísticas
            document.getElementById('total-books').textContent = books.length;
            document.getElementById('books-count').textContent = books.length;
            
            // Calcular calificación promedio
            if (books.length > 0) {
                const avg = books.reduce((sum, book) => sum + (book.calificacion || 0), 0) / books.length;
                document.getElementById('avg-rating').textContent = avg.toFixed(1);
                
                // Contar autores únicos
                const uniqueAuthors = new Set(books.map(book => book.autor.toLowerCase()));
                document.getElementById('unique-authors').textContent = uniqueAuthors.size;
            } else {
                document.getElementById('avg-rating').textContent = '0.0';
                document.getElementById('unique-authors').textContent = '0';
            }
        }

        function renderBooks() {
            if (books.length === 0) {
                emptyState.style.display = 'block';
                booksGrid.innerHTML = '';
                booksGrid.appendChild(emptyState);
                return;
            }
            
            emptyState.style.display = 'none';
            
            booksGrid.innerHTML = books.map(book => {
                // Generar URL de portada usando Open Library API
                const coverUrl = book.isbn 
                    ? `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg`
                    : null;
                
                // Generar estrellas de calificación
                const starsHTML = '★'.repeat(book.calificacion) + '☆'.repeat(5 - book.calificacion);
                
                return `
                    <div class="book-card" data-id="${book.id}">
                        <div class="book-cover-container">
                            ${coverUrl ? `
                                <img src="${coverUrl}" 
                                     alt="${book.titulo}"
                                     class="book-cover"
                                     onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\"book-placeholder\">📖</div>';">
                            ` : `
                                <div class="book-placeholder">📖</div>
                            `}
                        </div>
                        <div class="book-info">
                            <h3 class="book-title">${book.titulo}</h3>
                            <p class="book-author">${book.autor}</p>
                            
                            <div class="book-meta">
                                ${book.isbn ? `<span class="book-isbn">ISBN: ${book.isbn}</span>` : ''}
                                <span class="book-rating">${starsHTML}</span>
                            </div>
                            
                            ${book.notas ? `
                                <div class="book-notes">
                                    <strong>Notas:</strong> ${book.notas}
                                </div>
                            ` : ''}
                            
                            <div class="book-actions">
                                <button class="btn btn-edit" onclick="editBook(${book.id})">
                                    Editar
                                </button>
                                <button class="btn btn-delete" onclick="confirmDelete(${book.id}, '${book.titulo.replace(/'/g, "\\'")}')">
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function editBook(id) {
            const book = books.find(b => b.id === id);
            if (!book) return;

            // Rellenar formulario
            document.getElementById('bookId').value = book.id;
            document.getElementById('titulo').value = book.titulo;
            document.getElementById('autor').value = book.autor;
            document.getElementById('isbn').value = book.isbn || '';
            document.getElementById('notas').value = book.notas || '';
            
            // Configurar calificación
            currentRating = book.calificacion || 0;
            ratingInput.value = currentRating;
            stars.forEach((star, index) => {
                if (index < currentRating) {
                    star.classList.add('active');
                } else {
                    star.classList.remove('active');
                }
            });

            // Cambiar a modo edición
            editingBookId = book.id;
            document.getElementById('form-title').textContent = 'Editar Libro';
            document.getElementById('submit-btn').textContent = 'Actualizar Libro';
            document.getElementById('cancel-btn').style.display = 'block';
            
            // Scroll al formulario
            document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
        }

        function confirmDelete(id, title) {
            bookToDeleteId = id;
            bookToDeleteTitle.textContent = title;
            deleteModal.classList.add('active');
        }

        function closeModal() {
            deleteModal.classList.remove('active');
            bookToDeleteId = null;
        }

        function resetForm() {
            bookForm.reset();
            document.getElementById('bookId').value = '';
            editingBookId = null;
            currentRating = 0;
            ratingInput.value = '0';
            
            // Resetear estrellas
            stars.forEach(star => star.classList.remove('active'));
            
            // Restaurar título del formulario
            document.getElementById('form-title').textContent = 'Nuevo Libro';
            document.getElementById('submit-btn').textContent = 'Guardar Libro';
            document.getElementById('cancel-btn').style.display = 'block';
        }

        function showToast(message, type = 'success') {
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.innerHTML = `
                <span>${message}</span>
            `;
            
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.style.animation = 'slideInRight 0.3s ease reverse';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }

        
        window.editBook = editBook;
        window.confirmDelete = confirmDelete;

