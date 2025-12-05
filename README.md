# Turquoic Developer Assessment App

An interactive assessment platform designed to evaluate developer candidates and categorize them into specific training pathways based on their skills in programming, AI tools usage, and deployment basics.

## 🚀 Features

### For Candidates
- **Interactive Assessment Flow**: A guided step-by-step assessment.
- **Skill Evaluation**: Quizzes on Programming, AI Tools, and Deployment.
- **Coding Challenge**: A real-time coding environment (text-based) to solve a specific problem.
- **Motivation Essay**: A section for candidates to express their interest.
- **Instant Result**: Immediate categorization (A: Foundational, B: Ready, C: Advanced) upon completion.

### For Administrators
- **Admin Dashboard**: View all candidate submissions and their statuses.
- **Content Management**: 
    - Edit Quiz Questions and Options.
    - Update Coding Challenge instructions.
    - Configure **Pathway Logic** (Edit score thresholds for categories A, B, C).
- **Security**: Password-protected admin access.

## 🛠️ Tech Stack
- **Frontend**: React.js (Vite)
- **Styling**: Vanilla CSS (Custom properties & responsive design)
- **Routing**: React Router DOM
- **Data Persistence**: LocalStorage (Mock Backend)

## 📦 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/cristus/criscademy-assessment.git
   cd criscademy-assessment
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Run Locally**
   ```bash
   npm run dev
   ```
   The app will run at `http://localhost:5173`.

## 🔐 Admin Access

To access the Admin Dashboard:
1. Navigate to `/admin` (e.g., `http://localhost:5173/admin`).
2. Login with the following credentials:
   - **Password:** `admin123`

## 🌍 Deployment

This project is optimized for deployment on **Netlify** or **Render**.

### Netlify (Recommended)
1. Import the repository from GitHub.
2. Build Command: `npm run build`
3. Publish Directory: `dist`
4. The included `public/_redirects` file handles routing automatically.

## 📂 Project Structure

```
src/
├── components/      # React components (Quiz, Results, AdminDashboard, etc.)
├── services/        # Logic for Data & Auth (ContentService, AuthService)
├── styles/          # CSS files for each component
├── data/            # Initial static data (can be overridden by Admin config)
└── App.jsx          # Main application component with Routing
```
