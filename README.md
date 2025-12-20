# Virtual Server Manager

A web-based application for managing VirtualBox virtual machines.

## Project Structure

```
linux_final_project/
├── backend/           # Node.js + Express API
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── models/
│   │   ├── scripts/
│   │   └── config/
│   ├── scripts/       # Bash scripts for VirtualBox
│   └── database/      # SQLite database
└── frontend/          # React + Vite + Tailwind CSS
    └── src/
        ├── pages/
        ├── components/
        └── services/
```

## Setup Instructions

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Technologies Used

### Backend
- Node.js + Express
- SQLite3
- Bash Scripts
- VirtualBox VBoxManage CLI

### Frontend
- React 18
- Vite
- Tailwind CSS
- React Router
- Axios

## Development

Backend runs on: http://localhost:5000
Frontend runs on: http://localhost:3000
