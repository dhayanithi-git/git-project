const form = document.getElementById('book-form');
const bookList = document.getElementById('book-list');
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// ==================== THEME TOGGLE (WORKING PERFECTLY) ====================
if (localStorage.getItem('theme') === 'light') {
  body.classList.add('light');
  themeToggle.textContent = 'Dark Mode';
} else {
  body.classList.remove('light');
  themeToggle.textContent = 'Light Mode';
}

themeToggle.addEventListener('click', () => {
  body.classList.toggle('light');

  if (body.classList.contains('light')) {
    themeToggle.textContent = 'Dark Mode';
    localStorage.setItem('theme', 'light');
  } else {
    themeToggle.textContent = 'Light Mode';
    localStorage.setItem('theme', 'dark');
  }
});

// ==================== TOAST NOTIFICATION ====================
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ==================== FORM SUBMIT (POST + UPDATE) ====================
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const book = {
    title: form.title.value.trim(),
    author: form.author.value.trim(),
    price: Number(form.price.value),
    condition: form.condition.value,
    seller: form.seller.value.trim(),
    contact: form.contact.value.trim()
  };

  const editingId = form.dataset.editingId;

  try {
    if (editingId) {
      await fetch(`http://localhost:3000/books/${editingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
      });
      showToast('Book updated successfully!', 'success');
      delete form.dataset.editingId;
      form.querySelector('button[type="submit"]').textContent = 'Post Book';
    } else {
      await fetch('http://localhost:3000/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book)
      });
      showToast('Book posted successfully!', 'success');
    }

    form.reset();
    loadBooks();
  } catch (err) {
    showToast('Error saving book', 'error');
  }
});

// ==================== LOAD BOOKS WITH SEARCH + FILTER + EDIT/DELETE ====================
async function loadBooks() {
  try {
    const res = await fetch('http://localhost:3000/books');
    let books = await res.json();

    // Search & Filters
    const searchTerm = document.getElementById('search')?.value.toLowerCase() || '';
    const conditionFilter = document.getElementById('condition-filter')?.value || '';
    const priceSort = document.getElementById('price-sort')?.value || '';

    books = books.filter(book => {
      const matchesSearch = book.title.toLowerCase().includes(searchTerm) ||
                           book.author.toLowerCase().includes(searchTerm) ||
                           book.seller.toLowerCase().includes(searchTerm);
      const matchesCondition = !conditionFilter || book.condition === conditionFilter;
      return matchesSearch && matchesCondition;
    });

    if (priceSort === 'low') books.sort((a, b) => a.price - b.price);
    if (priceSort === 'high') books.sort((a, b) => b.price - a.price);

    // Update book count
    document.getElementById('book-count').textContent = books.length;

    // Display books
    bookList.innerHTML = books.length === 0
      ? '<p class="no-results">No books found yet</p>'
      : '';

    books.forEach(book => {
      const div = document.createElement('div');
      div.className = 'book-card';
      div.innerHTML = `
        <h3>${book.title}</h3>
        <p><strong>Author:</strong> ${book.author}</p>
        <p><strong>Price:</strong> ₹${book.price}</p>
        <p><strong>Condition:</strong> 
          <span class="badge ${book.condition.toLowerCase().replace(' ', '-')}">${book.condition}</span>
        </p>
        <p><strong>Seller:</strong> ${book.seller}</p>
        <p><strong>Contact:</strong> 
          <span class="contact-blur" onclick="this.textContent='${book.contact}'; this.style.color='inherit'; this.onclick=null;">
            Click to reveal
          </span>
        </p>
        <div class="card-actions">
          <button class="edit-btn" data-id="${book.id}">Edit</button>
          <button class="delete-btn" data-id="${book.id}">Delete</button>
        </div>
      `;
      bookList.appendChild(div);
    });

    // Edit Button
    document.querySelectorAll('.edit-btn').forEach(btn => {
      btn.onclick = () => {
        const book = books.find(b => b.id == btn.dataset.id);
        form.title.value = book.title;
        form.author.value = book.author;
        form.price.value = book.price;
        form.condition.value = book.condition;
        form.seller.value = book.seller;
        form.contact.value = book.contact;

        form.dataset.editingId = book.id;
        form.querySelector('button[type="submit"]').textContent = 'Update Book';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    });

    // Delete Button
    document.querySelectorAll('.delete-btn').forEach(btn => {
      btn.onclick = async () => {
        if (confirm('Delete this book listing?')) {
          await fetch(`http://localhost:3000/books/${btn.dataset.id}`, { method: 'DELETE' });
          showToast('Book deleted');
          loadBooks();
        }
      };
    });

  } catch (err) {
    bookList.innerHTML = '<center><p style="color: red;text-align:center">Please enter the details</p></center>';
  }
}

// ==================== LIVE SEARCH & FILTERS ====================
['search', 'condition-filter', 'price-sort'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', loadBooks);
    if (el.tagName === 'SELECT') el.addEventListener('change', loadBooks);
  }
});

// ==================== INITIAL LOAD ====================
loadBooks();