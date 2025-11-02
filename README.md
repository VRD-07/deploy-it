<div align="center">

# 🚀 CollabHub

### The Ultimate Hackathon Collaboration Platform

> **Built for teams, powered by real-time collaboration and AI.**  
> Chat 💬 | Manage Tasks 📋 | Get AI Summaries 🤖 — all in one place.

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat-square&logo=socket.io)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

---

**[Features](#-key-features) • [Tech Stack](#%EF%B8%8F-tech-stack) • [Quick Start](#%EF%B8%8F-quick-start) • [API Reference](#-api-reference) • [Deployment](#-deployment)**

---

</div>

## ✨ Overview

**CollabHub** is a complete real-time collaboration platform designed for hackathon teams. Built with modern technologies including React, Socket.io, Express, MongoDB, and AI integration (DeepSeek via OpenRouter), it helps teams **chat, manage tasks, and get AI-generated progress summaries** — seamlessly and in real time.

### 🎯 Why CollabHub?

- ⚡ **Real-Time Sync** – Instant updates across all team members
- 🤖 **AI-Powered Insights** – Smart summaries and recommendations
- 📱 **Modern UI** – Beautiful, responsive design that works everywhere
- 🚀 **Easy Setup** – Get up and running in minutes
- 🔒 **Team-Focused** – Private rooms with secure collaboration

---

## 🧠 Key Features

<div align="center">

### 💬 Real-Time Chat

</div>

- ⚡ **Instant Messaging** – Lightning-fast communication with Socket.io
- 👥 **Multi-User Rooms** – Unique 6-digit codes for easy team access
- 🕒 **Message History** – Persistent chat logs with timestamps
- 💾 **MongoDB Persistence** – Never lose your conversations
- ⌨️ **Typing Indicators** – See when teammates are typing

<div align="center">

### 📋 Task Management

</div>

- ➕ **Create Tasks** – Add tasks with descriptions and assignments
- ✏️ **Update Progress** – Track status (Pending / In Progress / Completed)
- 👤 **Assign Teammates** – Distribute work efficiently
- ❌ **Delete Tasks** – Clean up completed or irrelevant tasks
- 🔄 **Real-Time Updates** – Changes sync instantly across all clients
- 📊 **Visual Status** – Clear indicators for task progress

<div align="center">

### 🤖 AI-Powered Summaries

</div>

- 🧾 **Automatic Summaries** – Daily progress reports generated automatically
- 📈 **Smart Analysis** – Analyzes team chats and task progress
- 🧭 **Actionable Insights** – Suggests next steps and recommendations
- 💡 **Context-Aware** – Powered by DeepSeek AI via OpenRouter
- 🗂️ **Summary History** – Track progress over time
- 📝 **Export Ready** – Easy to share with stakeholders

<div align="center">

### 🎨 Modern UI / UX

</div>

- 💻 **Responsive Design** – Beautiful Tailwind CSS styling
- 🧭 **Tabbed Navigation** – Easy switching between Chat / Tasks / AI Summary
- ⚙️ **Real-Time Sync** – Instant data updates across all tabs
- 📱 **Mobile-Friendly** – Works perfectly on phones and tablets
- 🌈 **Dark Mode Ready** – Easy to extend with dark theme support

---

## 🛠️ Tech Stack

<div align="center">

| Layer | Technology |
|:------|:-----------|
| **🎨 Frontend** | React • Tailwind CSS • Socket.io-client • Axios • Vite |
| **⚙️ Backend** | Node.js • Express • Socket.io • CORS |
| **💾 Database** | MongoDB (via Mongoose) |
| **🤖 AI Integration** | DeepSeek AI via OpenRouter API |
| **☁️ Deployment** | Vercel (frontend) • Render/Railway (backend) • MongoDB Atlas |

</div>

---

## ⚙️ Quick Start

### 📋 Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) **v18+**
- [MongoDB](https://www.mongodb.com/) (local or Atlas)
- *(Optional)* [OpenRouter](https://openrouter.ai/) API key for AI summaries

---

### 🚀 Installation

#### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/collabhub.git
cd collabhub
```

#### 2️⃣ Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```env
MONGODB_URI=mongodb://localhost:27017/collabhub
OPENROUTER_API_KEY=your_api_key_here
DEEPSEEK_MODEL=deepseek/deepseek-chat
MAX_TOKENS=2048
TEMPERATURE=0.7
```

Start the backend server:

```bash
npm start
# → Server runs on http://localhost:3001
```

> 💡 **Tip:** Use `npm run dev` if you have nodemon installed for auto-reload during development!

#### 3️⃣ Frontend Setup

Open a new terminal:

```bash
cd client
npm install
npm run dev
# → Frontend runs on http://localhost:3000
```

#### 4️⃣ Access the Application

Open your browser and navigate to:

```
http://localhost:3000
```

---

## 🧩 How It Works

<div align="center">

### 📝 Step-by-Step Guide

</div>

#### 🏁 **Step 1: Create or Join a Room**

- **Create Room:** Click "Create Room" → Enter your name → Get unique 6-digit code
- **Join Room:** Click "Join Room" → Enter your name + room code

#### 💬 **Step 2: Collaborate Live**

- **Chat Tab:** Real-time messaging with teammates
- **Tasks Tab:** Create, update, and track team tasks
- **AI Summary Tab:** Generate intelligent progress summaries

#### 🤝 **Step 3: Invite Teammates**

Simply share your room code with your team members!

---

## 🧪 Testing Checklist

<div align="center">

Run through these steps to verify everything works:

</div>

- [ ] Open [http://localhost:3000](http://localhost:3000)
- [ ] Create a new room with your name
- [ ] Open another browser tab/window
- [ ] Join the room with a different username
- [ ] Send messages in both tabs → Verify instant sync
- [ ] Add tasks in one tab → Confirm real-time updates
- [ ] Generate AI summary → Check output quality
- [ ] Test on mobile device → Verify responsive design

> ✅ **Success!** Everything works perfectly across tabs, devices, and sessions!

---

## 📁 Project Structure

```
collabhub/
├── 📂 client/
│   ├── 📂 src/
│   │   ├── 📂 components/
│   │   │   └── 📄 ChatBox.jsx          # Real-time chat UI component
│   │   ├── 📂 pages/
│   │   │   └── 📄 Room.jsx             # Room creation/join page
│   │   ├── 📄 api.js                   # Socket.io + REST API setup
│   │   ├── 📄 App.jsx                  # Main React app component
│   │   ├── 📄 main.jsx                 # React entry point
│   │   └── 📄 index.css                # Global styles
│   ├── 📄 index.html
│   ├── 📄 package.json
│   ├── 📄 vite.config.js               # Vite configuration
│   └── 📄 tailwind.config.js           # Tailwind CSS configuration
│
├── 📂 server/
│   ├── 📂 models/
│   │   ├── 📄 Room.js                  # Room MongoDB model
│   │   └── 📄 Message.js               # Message MongoDB model
│   ├── 📄 server.js                    # Express + Socket.io server
│   └── 📄 package.json
│
└── 📄 README.md                        # You are here!
```

---

## 📡 API Reference

### 🗂️ Task Management Endpoints

| Method | Endpoint | Description | Request Body |
|:------:|:---------|:------------|:-------------|
| `GET` | `/api/rooms/:roomId/tasks` | Get all tasks for a room | - |
| `POST` | `/api/rooms/:roomId/tasks` | Create a new task | `{ text, assignedTo, status }` |
| `PATCH` | `/api/rooms/:roomId/tasks/:index` | Update a task | `{ text?, assignedTo?, status? }` |
| `DELETE` | `/api/rooms/:roomId/tasks/:index` | Delete a task | - |

### 🤖 AI Summary Endpoints

| Method | Endpoint | Description | Request Body |
|:------:|:---------|:------------|:-------------|
| `POST` | `/api/rooms/:roomId/summary` | Generate AI summary | - |
| `GET` | `/api/rooms/:roomId/summary` | Get all summaries | - |
| `GET` | `/api/rooms/:roomId/summary/latest` | Get latest summary | - |

---

## ⚡ Socket.io Events

### 📤 Client → Server Events

| Event | Description | Payload |
|:------|:------------|:--------|
| `create_room` | Create a new collaboration room | `{ userName }` |
| `validate_room_code` | Check if room code exists | `{ roomCode }` |
| `join_room` | Join an existing room | `{ roomCode, userName }` |
| `send_message` | Send a chat message | `{ roomId, userName, message }` |
| `typing_start` | User started typing | `{ roomId, userName }` |
| `typing_stop` | User stopped typing | `{ roomId, userName }` |

---

### 📥 Server → Client Events

| Event | Description | Payload |
|:------|:------------|:--------|
| `receive_message` | New message received | `{ userName, message, timestamp }` |
| `load_messages` | Chat history loaded | `[{ userName, message, timestamp }]` |
| `typing_users` | Typing indicators update | `[{ userName }]` |
| `room_update` | Room member count changed | `{ memberCount }` |

---

## 🌍 Deployment

### 🎨 Frontend Deployment (Vercel)

<div align="center">

**Recommended Platform:** [Vercel](https://vercel.com/)

</div>

```bash
cd client
npm run build

# Deploy /dist directory to Vercel
# Connect your GitHub repo for automatic deployments
```

**Environment Variables (if needed):**
```
VITE_API_URL=https://your-backend-url.com
```

### ⚙️ Backend Deployment (Render / Railway)

<div align="center">

**Recommended Platforms:** [Render](https://render.com/) or [Railway](https://railway.app/)

</div>

```bash
cd server

# Deploy the project
# Set the following environment variables:
```

**Required Environment Variables:**
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/collabhub
OPENROUTER_API_KEY=your_api_key_here
DEEPSEEK_MODEL=deepseek/deepseek-chat
MAX_TOKENS=2048
TEMPERATURE=0.7
PORT=3001
```

### 💾 Database Setup (MongoDB Atlas)

1. Create a [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
2. Create a new cluster
3. Get your connection string
4. Update `MONGODB_URI` in your backend `.env` file

---

## 💡 Future Enhancements

<div align="center">

### 🚧 Planned Features

</div>

- [ ] 🔐 **User Authentication** – JWT / OAuth integration
- [ ] 📎 **File Sharing** – Upload and share files in rooms
- [ ] 🎥 **Video / Voice Chat** – Integrated communication
- [ ] 📊 **Team Analytics** – Dashboard with team insights
- [ ] 📱 **Mobile App** – React Native version
- [ ] 🌐 **Internationalization** – Multi-language support
- [ ] 🎨 **Themes** – Dark mode and custom themes
- [ ] 📝 **Markdown Support** – Rich text formatting in messages
- [ ] 🔔 **Notifications** – Browser push notifications
- [ ] 🔍 **Search** – Search messages and tasks

---

## 🤝 Contributing

<div align="center">

We welcome contributions! Here's how you can help:

</div>

1. 🍴 **Fork** the repository
2. 🌿 **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. 💾 **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. 📤 **Push** to the branch (`git push origin feature/amazing-feature`)
5. 🔄 **Open** a Pull Request

---

## 👥 Contributors

<div align="center">

Built with ❤️ by an amazing hackathon team.

**Technologies Used:**
React ⚛️ | Node.js 🟩 | MongoDB 🍃 | Tailwind 🎨 | Socket.io ⚡ | DeepSeek 🤖

</div>

---

## 📄 License

<div align="center">

This project is licensed under the **MIT License**.

© 2025 – CollabHub Hackathon Team

</div>

---

<div align="center">

## 🎉 Ready to Collaborate?

**[🚀 Get Started Now](#%EF%B8%8F-quick-start)** • **[📖 View Documentation](#-overview)** • **[💬 Report Issues](https://github.com/yourusername/collabhub/issues)**

Open 👉 [http://localhost:3000](http://localhost:3000) or your **Vercel deployment link**, and start collaborating in real time!

---

**Made with ❤️ for hackathon teams worldwide**

⭐ **Star us on GitHub if you find this useful!**

</div>
