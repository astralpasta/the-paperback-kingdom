// OWNER SETTINGS: Public Instagram username, without @.
const INSTAGRAM_HANDLE = 'tpkbooks';
// Add actual stock, prices/conditions if desired, and image paths here; use only your own book photos.
const inventory = [
    {
        id: 'lotr',
        title: 'The Lord of the Rings',
        author: 'J. R. R. Tolkien',
        category: 'Fantasy',
        color: '#374f42'
    },
    {
        id: 'dune',
        title: 'Dune',
        author: 'Frank Herbert',
        category: 'Science Fiction',
        color: '#875133'
    },
    {
        id: 'animal',
        title: 'Animal Farm',
        author: 'George Orwell',
        category: 'Classics',
        color: '#793b35'
    },
    {
        id: 'metamorphosis',
        title: 'The Metamorphosis',
        author: 'Franz Kafka',
        category: 'Classics',
        color: '#4d514e'
    },
    {
        id: 'dorian',
        title: 'The Picture of Dorian Gray',
        author: 'Oscar Wilde',
        category: 'Classics',
        color: '#433e58'
    },
    {
        id: 'maze2',
        title: 'The Scorch Trials',
        author: 'James Dashner',
        category: 'Science Fiction',
        color: '#785b36'
    },
    {
        id: 'maze3',
        title: 'The Death Cure',
        author: 'James Dashner',
        category: 'Science Fiction',
        color: '#3c525f'
    },
    {
        id: 'god',
        title: 'The God of Small Things',
        author: 'Arundhati Roy',
        category: 'Fiction',
        color: '#693d43'
    },
    {
        id: '1984',
        title: '1984',
        author: 'George Orwell',
        category: 'Classics',
        color: '#423b38'
    },
    {
        id: 'prophet',
        title: 'The Prophet',
        author: 'Kahlil Gibran',
        category: 'Classics',
        color: '#5c614b'
    },
    {
        id: 'tiger',
        title: 'The White Tiger',
        author: 'Aravind Adiga',
        category: 'Fiction',
        color: '#926139'
    },
    {
        id: 'atomic',
        title: 'Atomic Habits',
        author: 'James Clear',
        category: 'Non-fiction',
        color: '#635d46'
    },
    {
        id: 'deep',
        title: 'Deep Work',
        author: 'Cal Newport',
        category: 'Non-fiction',
        color: '#324b5b'
    },
    {
        id: 'prince',
        title: 'The Prince',
        author: 'Niccolò Machiavelli',
        category: 'Classics',
        color: '#762f39'
    },
    {
        id: 'jobs',
        title: 'Steve Jobs',
        author: 'Walter Isaacson',
        category: 'Non-fiction',
        color: '#444946'
    },
    {
        id: 'wimpy',
        title: 'Diary of a Wimpy Kid',
        author: 'Jeff Kinney',
        category: 'Fiction',
        color: '#893d3b'
    }
];

// ===== DOM helper and current state =====
// $ is a shortcut for finding an HTML element by its ID.
const $ = id => document.getElementById(id);
let selected = new Set();
let category = 'All books';

// Restore the reading list saved in this browser.
try {
    const stored = JSON.parse(localStorage.getItem('tpk-list') || '[]');
    if (Array.isArray(stored)) {
        selected = new Set(stored.filter(id => inventory.some(book => book.id === id)));
    }
} catch (error) {
    // The site still works when browser storage is unavailable.
}

const categories = [
    'All books', 'Fantasy', 'Science Fiction', 'Fiction', 'Classics', 'Non-fiction'
];

// Create an HTML element with an optional CSS class and text.
function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// ===== Category filters =====
function filters() {
    const buttons = categories.map(name => {
        const active = name === category;
        const button = node('button', 'filter' + (active ? ' active' : ''), name);
        button.type = 'button';
        button.setAttribute('aria-pressed', String(active));
        button.onclick = () => {
            category = name;
            filters();
            render();
        };
        return button;
    });
    $('filters').replaceChildren(...buttons);
}

// ===== Search, sort and display the catalogue =====
function render() {
    const query = $('search').value.toLowerCase().trim();
    const shown = inventory.filter(book => {
        const matchesCategory = category === 'All books' || book.category === category;
        const matchesSearch = `${book.title} ${book.author}`.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    if ($('sort').value === 'az') {
        shown.sort((a, b) => a.title.localeCompare(b.title));
    }
    if ($('sort').value === 'za') {
        shown.sort((a, b) => b.title.localeCompare(a.title));
    }

    $('count').textContent = shown.length + ' ' + (shown.length === 1 ? 'title' : 'titles');
    $('books').replaceChildren();

    if (!shown.length) {
        $('books').append(node('div', 'empty', 'No books match your search. Try another title or category.'));
        return;
    }

    for (const book of shown) {
        $('books').append(createBookCard(book));
    }
}

// Build a single book card, including its photo or placeholder.
function createBookCard(book) {
    const card = node('article', 'book');
    const cover = node('div', 'cover');

    if (book.image) {
        const image = node('img');
        image.src = book.image;
        image.alt = 'Photo of ' + book.title;
        image.loading = 'lazy';
        cover.append(image);
    } else {
        const placeholder = node('div', 'mockbook');
        placeholder.style.background = book.color;
        placeholder.setAttribute('aria-hidden', 'true');
        placeholder.append(
            node('span', 'orn', '✦'),
            node('b', '', book.title),
            node('small', '', book.author)
        );
        cover.append(placeholder);
    }

    const body = node('div', 'bookbody');
    body.append(
        node('span', 'category', book.category),
        node('h3', '', book.title),
        node('p', 'author', book.author)
    );

    const button = node('button', 'ask');
    button.type = 'button';
    updateBookButton(button, book.id);

    button.onclick = () => {
        if (selected.has(book.id)) {
            selected.delete(book.id);
        } else {
            selected.add(book.id);
        }
        save();
        updateBookButton(button, book.id);
        updateCart();
    };

    body.append(button);
    card.append(cover, body);
    return card;
}

function updateBookButton(button, bookId) {
    const isSelected = selected.has(bookId);
    button.className = 'ask' + (isSelected ? ' added' : '');
    button.textContent = isSelected ? '✓ On your list' : '+ Add to reading list';
    button.setAttribute('aria-pressed', String(isSelected));
}

// ===== Reading list and browser storage =====
function save() {
    try {
        localStorage.setItem('tpk-list', JSON.stringify([...selected]));
    } catch (error) {
        // Reading list still works until the page is closed or refreshed.
    }
}

function updateCart() {
    const picked = inventory.filter(book => selected.has(book.id));
    $('basketCount').textContent = picked.length;
    $('items').replaceChildren();

    if (!picked.length) {
        $('items').append(node('p', '', 'Your reading list is empty. Add titles from the collection.'));
    }

    for (const book of picked) {
        const row = node('div', 'item');
        const remove = node('button', '', 'Remove');
        remove.type = 'button';
        remove.onclick = () => {
            selected.delete(book.id);
            save();
            render();
            updateCart();
        };
        row.append(node('span', '', book.title), remove);
        $('items').append(row);
    }

    // Build the message the visitor can copy into Instagram.
    const titles = picked.map(book => '- ' + book.title).join('\n');
    $('message').value = picked.length
        ? 'Hi The Paperback Kingdom! I am interested in the following books:\n'
            + titles
            + '\nCould you please confirm availability, condition and prices? Thank you!'
        : '';
    $('copy').disabled = !picked.length;
    $('status').textContent = '';
}

// ===== Open and close the side panel =====
function openDrawer() {
    $('drawer').inert = false;
    $('drawer').classList.add('open');
    $('overlay').classList.add('open');
    $('closeCart').focus();
    document.body.style.overflow = 'hidden';
}

function closeDrawer() {
    $('drawer').classList.remove('open');
    $('overlay').classList.remove('open');
    $('openCart').focus();
    $('drawer').inert = true;
    document.body.style.overflow = '';
}

// ===== Connect the controls =====
$('openCart').onclick = openDrawer;
$('closeCart').onclick = closeDrawer;
$('overlay').onclick = closeDrawer;
$('search').oninput = render;
$('sort').onchange = render;

// Escape closes the panel. Tab stays within the open panel.
document.addEventListener('keydown', event => {
    if (!$('drawer').classList.contains('open')) return;
    if (event.key === 'Escape') closeDrawer();

    if (event.key === 'Tab') {
        const focusable = [...$('drawer').querySelectorAll('button:not(:disabled),textarea,a[href]')]
            .filter(element => element.getClientRects().length);
        const first = focusable[0];
        const last = focusable.at(-1);

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});

// Copy the enquiry. If clipboard access fails, select the text instead.
$('copy').onclick = async () => {
    try {
        await navigator.clipboard.writeText($('message').value);
        $('status').textContent = 'Enquiry copied!';
    } catch (error) {
        $('message').focus();
        $('message').select();
        $('status').textContent = 'Select and copy the enquiry above.';
    }
};

// Set the Instagram links using the owner setting at the top of this file.
if (/^[A-Za-z0-9_.]{1,30}$/.test(INSTAGRAM_HANDLE)) {
    for (const id of ['igLink', 'drawerIg']) {
        $(id).href = 'https://www.instagram.com/' + INSTAGRAM_HANDLE + '/';
        $(id).style.display = 'inline-block';
    }
}

// ===== Initial page setup =====
filters();
render();
updateCart();
