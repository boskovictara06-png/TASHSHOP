const API_URL = 'http://localhost:3000/api/products';

let allProducts = []; // Globalna varijabla za čuvanje dohvaćenih proizvoda

async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        allProducts = await response.json(); // Čuvamo originalne podatke
        displayProducts(allProducts); // Pozivamo funkciju za iscrtavanje
    } catch (error) {
        console.error("Greška pri učitavanju:", error);
    }
}

// Nova funkcija koja samo iscrtava prosleđeni niz
function displayProducts(products) {
    const container = document.getElementById('product-grid');
    if (!container) return;
    
    container.innerHTML = '';

    products.forEach(p => {
        const card = document.createElement('div');
        const redirectPath = `dodaj-poen.html?url=${encodeURIComponent(p.url)}`;
        card.className = 'card';
        card.innerHTML = `
            <img src="http://localhost:3000${p.image}" alt="${p.name}" style="width:100%; border-radius:5px;">
            <h3 class="brand-name">${p.brand}</h3>
            <p>${p.name.substring(0, 28) + (p.name.length >= 28 ? "..." : " ")}</p>
            <p><strong>${p.price} RSD</strong></p>
            <a href="${redirectPath}" target="_blank" class="btn-main" style="display:block; text-align:center; font-size:0.8rem;">Kupi odmah</a>
        `;
        container.appendChild(card);
    });
}

// Logika za sortiranje
document.addEventListener('DOMContentLoaded', () => {
    const sortSelect = document.getElementById('sort-price');

    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            const criteria = e.target.value;
            let sortedArray = [...allProducts]; // Pravimo kopiju niza

            if (criteria === 'asc') {
                sortedArray.sort((a, b) => a.price - b.price);
            } else if (criteria === 'desc') {
                sortedArray.sort((a, b) => b.price - a.price);
            }
            
            // Ponovo iscrtavamo sortirane proizvode
            displayProducts(sortedArray);
        });
    }
});
// Handle Admin Form Submission
if(document.getElementById('addProductFrom')){
    document.getElementById('addProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // We use FormData because we are sending a file (image)
    const formData = new FormData();
    formData.append('name', document.getElementById('pName').value);
    formData.append('brand', document.getElementById('pBrand').value);
    formData.append('price', document.getElementById('pPrice').value);
    formData.append('url', document.getElementById('pUrl').value);
    
    // Create an input for the file in your HTML or select it here
    // Assumes you added <input type="file" id="pImage"> to your HTML
    const fileInput = document.getElementById('pImage');
    if (fileInput.files[0]) {
        formData.append('image', fileInput.files[0]);
    }

    const response = await fetch(API_URL, {
        method: 'POST',
        body: formData // No Headers needed, browser sets content-type for FormData
    });

    if (response.ok) {
        alert('Proizvod uspešno dodat!');
        loadProducts();
        e.target.reset();
    }
});
}

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Prikupljanje podataka iz input polja (pazi da dodas id-eve u HTML ako ih nema)
            const formData = {
                name: contactForm.querySelector('input[type="text"]').value,
                email: contactForm.querySelector('input[type="email"]').value,
                message: contactForm.querySelector('textarea').value
            };

            try {
                const response = await fetch('http://localhost:3000/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (result.success) {
                    contactForm.reset(); // Isprazni formu
                } else {
                    alert('Došlo je do greške. Pokušajte ponovo.');
                }
            } catch (error) {
                console.error('Greška:', error);
                alert('Server nije dostupan.');
            }
        });
    }
});



// Logika za dodavanje proizvoda
if (document.getElementById('addProductForm')) {
    document.getElementById('addProductForm').addEventListener('submit', async (e) => {
        e.preventDefault();

        // FormData je neophodan za slanje fajlova (slika) preko Multera
        const formData = new FormData();
        formData.append('name', document.getElementById('pName').value);
        formData.append('brand', document.getElementById('pBrand').value);
        formData.append('price', document.getElementById('pPrice').value);
        formData.append('url', document.getElementById('pUrl').value);

        const fileInput = document.getElementById('pImage');
        if (fileInput.files[0]) {
            formData.append('image', fileInput.files[0]);
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                alert('Uspešno: Proizvod je objavljen na TASH.SHOP!');
                e.target.reset();
                // Opciono: prebaci korisnika na listu proizvoda da vidi promenu
                // window.location.href = 'proizvodi.html';
            } else {
                alert('Greška pri čuvanju proizvoda.');
            }
        } catch (error) {
            console.error('Greška:', error);
            alert('Server nije dostupan.');
        }
    });
}


// Funkcija koja izlistava proizvode samo za Admina sa dugmićima
async function loadAdminProducts() {
    const res = await fetch('http://localhost:3000/api/products');
    const products = await res.json();
    const list = document.getElementById('admin-product-list');
    
    if(!list) return; // Ako nismo na admin stranici, prekini
    
    list.innerHTML = '';
    products.forEach(p => {
        list.innerHTML += `
            <div class="card" style="display: flex; width:100%; align-items: center; justify-content: space-between; padding: 10px; margin-bottom: 10px; background: white;">
                <img src="http://localhost:3000${p.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
                <div style="flex: 1; margin-left: 15px; color: var(--sec-accent);">
                    <strong>${p.brand}</strong> - ${p.name} (${p.price} RSD)
                </div>
                <div>
                    <button onclick="editProduct(${p.id}, '${p.name}', ${p.price})" style="background: var(--accent); border:none; color:white; padding: 5px 10px; border-radius: 5px; cursor:pointer;">Izmeni</button>
                    <button onclick="deleteProduct(${p.id})" style="background: #ff4d4d; border:none; color:white; padding: 5px 10px; border-radius: 5px; cursor:pointer; margin-left:5px;">Obriši</button>
                </div>
            </div>
        `;
    });
}



// Funkcija koja inicijalizuje pretragu
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase(); // Pretvaramo u mala slova radi lakšeg poređenja
            const allCards = document.querySelectorAll('.card');

            allCards.forEach(card => {
                // Izvlačimo tekst brenda i naziva iz kartice
                const brand = card.querySelector('.brand-name').textContent.toLowerCase();
                const name = card.querySelector('h3').textContent.toLowerCase();

                // Ako termin pretrage postoji u brendu ili nazivu, prikaži karticu, inače sakrij
                if (brand.includes(searchTerm) || name.includes(searchTerm)) {
                    card.style.display = 'block'; // Ili 'flex' zavisno od tvog CSS-a
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }

    // Logika za Image Preview
const pImageInput = document.getElementById('pImage');
const previewContainer = document.getElementById('imagePreviewContainer');
const previewImage = document.getElementById('imagePreview');

if (pImageInput) {
    pImageInput.addEventListener('change', function() {
        const file = this.files[0];
        
        if (file) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                previewImage.setAttribute('src', e.target.result);
                previewContainer.classList.remove('hidden');
            }
            
            reader.readAsDataURL(file);
        } else {
            previewContainer.classList.add('hidden');
        }
    });
}
});


function otvoriModal(opcije) {
    return new Promise((resolve) => {
        const modal = document.getElementById('customModal');
        const inputsDiv = document.getElementById('modalInputs');
        const messageP = document.getElementById('modalMessage');
        const confirmBtn = document.getElementById('modalConfirmBtn');
        const cancelBtn = document.getElementById('modalCancelBtn');

        // Postavljanje naslova
        document.getElementById('modalTitle').innerText = opcije.naslov;

        // Ako je tip 'edit', prikaži polja i popuni ih starim vrednostima
        if (opcije.tip === 'edit') {
            messageP.classList.add('hidden');
            inputsDiv.classList.remove('hidden');
            document.getElementById('editName').value = opcije.ime;
            document.getElementById('editPrice').value = opcije.cena;
        } else {
            // Ako je tip 'delete', samo prikaži poruku
            messageP.classList.remove('hidden');
            inputsDiv.classList.add('hidden');
            messageP.innerText = opcije.poruka;
        }

        modal.classList.remove('hidden');

        const zatvori = (potvrdjeno) => {
            let podaci = null;
            if (potvrdjeno && opcije.tip === 'edit') {
                podaci = {
                    name: document.getElementById('editName').value,
                    price: document.getElementById('editPrice').value
                };
            }
            modal.classList.add('hidden');
            confirmBtn.onclick = null;
            cancelBtn.onclick = null;
            resolve(potvrdjeno ? (podaci || true) : false);
        };

        confirmBtn.onclick = () => zatvori(true);
        cancelBtn.onclick = () => zatvori(false);
    });
}

// --- OSVEŽENE FUNKCIJE ZA BRISANJE I IZMENU ---

async function deleteProduct(id) {
    const potvrdjeno = await otvoriModal({
        tip: 'delete',
        naslov: 'Brisanje artikla',
        poruka: 'Da li ste sigurni da želite trajno da uklonite ovaj proizvod?'
    });

    if (potvrdjeno) {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        if (res.ok) {
            loadAdminProducts();
            if(typeof osveziAdminStatistiku === 'function') osveziAdminStatistiku();
        }
    }
}

async function editProduct(id, oldName, oldPrice) {
    const noviPodaci = await otvoriModal({
        tip: 'edit',
        naslov: 'Izmena proizvoda',
        ime: oldName,
        cena: oldPrice
    });

    // Ako korisnik nije kliknuo "Otkaži" i uneo je podatke
    if (noviPodaci && noviPodaci.name && noviPodaci.price) {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(noviPodaci)
        });
        
        if (res.ok) {
            loadAdminProducts();
            if(typeof osveziAdminStatistiku === 'function') osveziAdminStatistiku();
        }
    }
}

loadProducts();
loadAdminProducts()