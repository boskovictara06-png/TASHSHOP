const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const DATA_FILE = path.join(__dirname, 'proizvodi.json');
const CONTACT_FILE = path.join(__dirname, 'forma.json');


app.use(cors());
app.use(bodyParser.json());
// Serve the uploads folder publicly so the frontend can see images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MULTER SETUP: Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

// Helper to read JSON file
const readData = () => {
    if (!fs.existsSync(DATA_FILE)) return [];
    const data = fs.readFileSync(DATA_FILE);
    return JSON.parse(data);
};

// Helper to write JSON file
const writeData = (data) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
};

// GET: All products
app.get('/api/products', (req, res) => {
    res.json(readData());
});

// POST: Add product with image
app.post('/api/products', upload.single('image'), (req, res) => {
    const products = readData();
    const newProduct = {
        id: Date.now(),
        name: req.body.name,
        brand: req.body.brand,
        price: req.body.price,
        // Save the path to the uploaded image
        image: req.file ? `/uploads/${req.file.filename}` : null,
        url: req.body.url
    };

    products.push(newProduct);
    writeData(products);
    res.status(201).json(newProduct);
});

// DELETE: Brisanje proizvoda po ID-u
app.delete('/api/products/:id', (req, res) => {
    let products = readData();
    const id = parseInt(req.params.id);
    products = products.filter(p => p.id !== id);
    writeData(products);
    res.json({ success: true, message: "Proizvod obrisan" });
});

// PUT: Izmena postojećeg proizvoda
app.put('/api/products/:id', (req, res) => {
    let products = readData();
    const id = parseInt(req.params.id);
    const index = products.findIndex(p => p.id === id);

    if (index !== -1) {
        products[index] = { ...products[index], ...req.body };
        writeData(products);
        res.json({ success: true, message: "Proizvod izmenjen" });
    } else {
        res.status(404).json({ message: "Proizvod nije pronađen" });
    }
});


// Endpoint za primanje poruka iz kontakt forme
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;

    // 1. Pročitaj postojeće poruke
    let messages = [];
    if (fs.existsSync(CONTACT_FILE)) {
        const fileData = fs.readFileSync(CONTACT_FILE);
        messages = JSON.parse(fileData);
    }

    // 2. Kreiraj novu poruku sa timestamp-om
    const newMessage = {
        id: Date.now(),
        name,
        email,
        message,
        date: new Date().toLocaleString('sr-RS')
    };

    // 3. Dodaj u niz i sačuvaj nazad u JSON
    messages.push(newMessage);
    fs.writeFileSync(CONTACT_FILE, JSON.stringify(messages, null, 2));

    res.status(200).json({ success: true, message: "Poruka je uspešno sačuvana!" });
});

// Endpoint koji povećava broj poena (klikova) i vraća originalni URL
app.get('/api/redirect', (req, res) => {
    const targetUrl = req.query.url;
    if (!targetUrl) return res.status(400).send("Nema URL-a");

    let products = readData();
    
    // Pronađi proizvod koji ima taj URL i povećaj mu klikove
    const productIndex = products.findIndex(p => p.url === targetUrl);
    
    if (productIndex !== -1) {
        // Ako proizvod nema polje clicks, postavi ga na 0 pre povećanja
        if (!products[productIndex].clicks) products[productIndex].clicks = 0;
        
        products[productIndex].clicks += 1;
        writeData(products);
        console.log(`Klik zabeležen za: ${products[productIndex].name}. Ukupno: ${products[productIndex].clicks}`);
    }

    // Vrati targetUrl da bi frontend mogao da uradi redirect
    res.json({ redirectUrl: targetUrl });
});


app.listen(3000, () => console.log('Server running on http://localhost:3000'));