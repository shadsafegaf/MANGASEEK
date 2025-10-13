# MangaSeek - Manga Library Application

## Project Summary

MangaSeek is a web application designed for manga enthusiasts to easily search, add, and manage their manga collections. It provides a clean, intuitive interface to browse manga titles, view detailed information, upload cover images, and keep track of collections all in one place.

---

## Key Features

- Search manga by title with instant results  
- Add new manga with title, author, genre, summary, and cover image  
- View manga details in a modal popup  
- Delete manga entries  
- User authentication with login/logout  
- Responsive, clean design

---

## Technologies Used

- Vue.js (frontend)  
- Axios for API calls  
- RESTful API backend (Node.js/Express recommended)  
- MongoDB (recommended for data storage)  
- Image uploads handled via multipart/form-data

---

## How to Run the Application

### Prerequisites

- Node.js and npm installed  
- MongoDB running (local or remote)  
- Backend API available at `http://localhost:5000/api` (adjust if different)

### Steps

1. Clone the repository:

```bash
git clone https://github.com/yourusername/mangaseek.git
cd mangaseek
Install dependencies:

bash
Copy code
npm install
Configure environment variables:

Create a .env file in the project root with the following (adjust as needed):

ini
Copy code
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
Start the application (both frontend and backend if combined):

bash
Copy code
npm run start
If your setup separates frontend and backend, start them both accordingly.

Open your browser and go to:

arduino
Copy code
http://localhost:8080