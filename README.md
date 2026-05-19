# 👗 Trendy Threads — E-Commerce Website

## 📁 Project Structure
```
trendy-threads/
├── index.html        → Home page
├── products.html     → Shop / Products page
├── contact.html      → Contact & Order form
├── style.css         → All styles
├── main.js           → jQuery + JS logic
├── contact.php       → PHP form handler (needs PHP server)
└── images/
    ├── floral.jpg
    ├── handbag.jpg
    ├── heel.jpg
    ├── top.jpg
    ├── jacket.jpg
    └── jewellery.jpg
```

## 🚀 How to Run in VS Code

### Option 1 — Live Server (Recommended, HTML/JS only)
1. Open the `trendy-threads` folder in VS Code
2. Install the **Live Server** extension (by Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Site opens at `http://127.0.0.1:5500`

> ⚠️ The contact form (PHP) won't send email in Live Server mode,
> but it will show a demo success message gracefully.

### Option 2 — XAMPP/WAMP (Full PHP support)
1. Install **XAMPP** (https://www.apachefriends.org)
2. Copy the `trendy-threads` folder to `C:/xampp/htdocs/`
3. Start Apache in XAMPP Control Panel
4. Open `http://localhost/trendy-threads/`
5. Contact form will fully work + save to `contact_submissions.log`

## 💡 Replace Placeholder Images
Drop your real product photos into the `images/` folder with these names:
- `floral.jpg` — Floral Dress
- `handbag.jpg` — Stylish Handbag
- `heel.jpg` — Classic Heels
- `top.jpg` — Summer Top
- `jacket.jpg` — Denim Jacket
- `jewellery.jpg` — Fashion Jewellery

## 🛠 Technologies Used
- **HTML5** — Structure
- **CSS3** — Styling, animations, responsive design
- **JavaScript (ES6)** — Loader, counters, scroll reveal, cart, modals
- **jQuery 3.7** — AJAX, DOM manipulation, filters, search
- **PHP** — Contact form backend, input validation, email sending
