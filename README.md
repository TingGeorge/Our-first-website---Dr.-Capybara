# 🦫 Dr. Capybara AI

<div align="center">

![Dr. Capybara](photo/Dr.png)

**A powerful AI assistant web application featuring both Chat Mode and Interactive Mode, powered by Groq API with multiple LLM models.**

[![Made with Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![PHP](https://img.shields.io/badge/PHP-777BB4?style=for-the-badge&logo=php&logoColor=white)](https://www.php.net/)
[![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Groq](https://img.shields.io/badge/Groq-FF6B35?style=for-the-badge&logo=groq&logoColor=white)](https://groq.com/)

### 🎬 Watch Demo

[![Watch the Demo](https://img.youtube.com/vi/jr0oCO5U6Jk/maxresdefault.jpg)](https://youtu.be/jr0oCO5U6Jk)

▶️ **[Click to watch the demo video](https://youtu.be/jr0oCO5U6Jk)**

</div>

---

## ✨ Features

<table>
<tr>
<td width="60%">

- 💬 **Chat Mode**: Conversational AI interface using Kimi K2 / Llama 4 Scout models
- 🖥️ **Interactive Mode**: Visual interaction with screen capture capabilities using Llama 4 Maverick
- 🔐 **User Authentication**: Secure login and registration system
- 🗄️ **Database Integration**: MySQL database for user management and chat history
- 🎨 **Responsive Design**: Modern, dark-themed UI with smooth animations

</td>
<td width="40%" align="center">

<img src="Capybara_AI/capybara_picture_elements/tool_capy.png" alt="Tool Capybara" width="200"/>

</td>
</tr>
</table>

## 🛠️ Tech Stack

- **Frontend**: HTML, CSS, JavaScript
- **Backend**: PHP, Node.js (Express)
- **Database**: MySQL
- **AI API**: Groq API (Kimi K2, Llama 4 Maverick, Llama 4 Scout)
- **Other**: Puppeteer (screen capture)

## 📋 What You Need

Before getting started, please install:

| Requirement | Description | Link |
|-------------|-------------|------|
| XAMPP | PHP & MySQL environment | [Download](https://www.apachefriends.org/) |
| Node.js | JavaScript runtime (v18+) | [Download](https://nodejs.org/) |
| Groq API Key | Free AI API access | [Get Key](https://console.groq.com/) |

## 🚀 Quick Start

### Step 1: Download the Project

```bash
git clone https://github.com/YOUR_USERNAME/Dr-Capybara-AI.git
cd Dr-Capybara-AI
```

### Step 2: Set Up the Database

1. Open **XAMPP Control Panel** and start **Apache** + **MySQL**
2. Go to [phpMyAdmin](http://localhost/phpmyadmin) in your browser
3. Create a new database called `Capybara`

### Step 3: Configure Your Settings

**Database connection:**
```bash
cp connection.example.php connection.php
```
Then edit `connection.php` with your MySQL username and password.

**API key:**
```bash
cd Capybara_AI
cp .env.example .env
```
Then edit `.env` and paste your Groq API key.

> � **Tip:** Get a free API key at [console.groq.com](https://console.groq.com/)

### Step 4: Install Dependencies

```bash
cd Capybara_AI
npm install
```

## ▶️ Running the App

1. **Start XAMPP** - Make sure Apache and MySQL are running
2. **Start the AI services:**
   ```bash
   cd Capybara_AI
   npm run ALL
   ```
3. **Open your browser** and go to:
   ```
   http://localhost/Final_Capybara_AI_Project/
   ```

🎉 **That's it!** You should now see Dr. Capybara AI ready to help you.

## 🏗️ System Architecture

<div align="center">

![System Architecture](Architecture_Diagrams/system_architecture.png)

</div>

## 📁 Project Structure

```
Final_Capybara_AI_Project/
├── Capybara_AI/
│   ├── Chat_mode/           # Chat interface components
│   ├── Interactive_mode/    # Interactive mode with screen capture
│   ├── src/
│   │   ├── groq_api.js      # Groq API server
│   │   ├── screenshot.js    # Screenshot service
│   │   └── bridgeDB.php     # Database bridge
│   ├── .env                 # Environment variables (not in repo)
│   ├── .env.example         # Environment template
│   └── package.json         # Node.js dependencies
├── login/                   # Login page
├── register/                # Registration page
├── photo/                   # Image assets
├── Architecture_Diagrams/   # System architecture documentation
├── connection.php           # Database config (not in repo)
├── connection.example.php   # Database config template
├── .gitignore              # Git ignore rules
└── README.md               # This file
```

## 👤 Authors

<table>
<tr>
<td align="center">
<img src="Capybara_AI/capybara_picture_elements/reading_capy.png" width="100"/>
<br />
<b>Ting</b>
</td>
<td align="center">
<img src="Capybara_AI/capybara_picture_elements/writting_capy.png" width="100"/>
<br />
<b>Xiayaya</b>
</td>
</tr>
</table>

---

<div align="center">

**Made with ❤️ and 🦫**

<img src="Capybara_AI/Chat_mode/Capy_on_the_ground.png" width="150"/>

</div>
