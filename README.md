# 🥗 NutriTrackr

> AI-powered packaged food ingredient analyzer that helps users make healthier food choices by scanning product barcodes and providing personalized nutritional insights.

![GitHub stars](https://img.shields.io/github/stars/jayeshvij/Nutri-Trackr?style=for-the-badge)
![GitHub forks](https://img.shields.io/github/forks/jayeshvij/Nutri-Trackr?style=for-the-badge)
![GitHub license](https://img.shields.io/github/license/jayeshvij/Nutri-Trackr?style=for-the-badge)

---

## 📖 Overview

NutriTrackr is a cross-platform mobile application that analyzes packaged food products using barcode scanning and AI-powered ingredient processing.

The application converts complex ingredient labels into easy-to-understand information, detects allergens, assigns a health score, and recommends healthier alternatives based on user preferences.

---

## ✨ Features

- 📷 Barcode scanning for packaged food products
- 🤖 AI-powered ingredient analysis
- 📊 Personalized health score generation
- ⚠️ Allergen detection
- 🥦 Ingredient categorization
- 📈 Visual nutrition and health indicators
- ❤️ Personalized recommendations
- 🌱 Dietary preference support (Vegan, Vegetarian, Keto, etc.)
- 💾 Local data persistence
- 👥 Community product contribution workflow

---

## 🏗️ Architecture

```
Mobile App (React Native + Expo)
            │
            ▼
      Express.js API
            │
    ┌───────┴────────┐
    ▼                ▼
OpenAI API     PostgreSQL Database
                     │
             Cached Product Reports
```

Products already available in the database are served directly without making additional AI requests, improving response time and reducing API costs.

---

## 🛠️ Tech Stack

### Frontend

- React Native
- Expo
- TypeScript
- Expo Router
- TanStack Query

### Backend

- Node.js
- Express.js
- TypeScript

### Database

- PostgreSQL
- Drizzle ORM

### AI & APIs

- OpenAI API
- Open Food Facts API

### Tools

- pnpm Workspaces
- Git
- GitHub

---

## 📱 Screenshots

> Add screenshots here

```
assets/
    home.png
    scanner.png
    report.png
```

Example:

```md
![Home](assets/home.png)
![Scanner](assets/scanner.png)
![Health Report](assets/report.png)
```

---

## 🚀 Installation

### Clone the repository

```bash
git clone https://github.com/jayeshvij/Nutri-Trackr.git

cd Nutri-Trackr
```

### Install dependencies

```bash
pnpm install
```

### Configure Environment Variables

Create a `.env` file.

```env
DATABASE_URL=

OPENAI_API_KEY=

OPENFOODFACTS_API=
```

### Run Backend

```bash
pnpm --filter api-server dev
```

### Run Mobile App

```bash
pnpm --filter mobile start
```

---

## 📂 Project Structure

```
Nutri-Trackr
│
├── artifacts
│   ├── mobile
│   └── api-server
│
├── packages
│   ├── db
│   ├── api-client
│   ├── api-spec
│   └── shared
│
├── assets
├── docs
└── README.md
```

---

## 🔄 Application Workflow

1. User scans a food product barcode.
2. Product information is searched in the local database.
3. If available, the stored report is returned instantly.
4. Otherwise:
   - Product details are fetched from Open Food Facts.
   - Ingredients are processed using OpenAI.
   - Health score is calculated.
   - Allergens are detected.
   - Recommendations are generated.
5. Report is stored in the database for future requests.

---

## 🎯 Future Improvements

- OCR support for ingredient labels
- Nutrition comparison between products
- Daily nutrition tracking
- Meal planning
- Wearable device integration
- Offline barcode database
- Product history analytics

---

## 👨‍💻 Author

**Jayesh Vij**

- GitHub: https://github.com/jayeshvij
- LinkedIn: https://linkedin.com/in/jayesh-vij-16a79b228

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Push your branch.
5. Open a Pull Request.

---

## ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub!

---

## 📄 License

This project is licensed under the MIT License.
