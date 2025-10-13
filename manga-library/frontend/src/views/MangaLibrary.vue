<template>
  <div id="app">
    <div class="header">
      <div class="logo-icon">
        <img src="/images/logo.png" alt="Manga Library Logo" />
      </div>
      <h1>MangaSeek</h1>
      <button @click="logout" class="logout-btn">Logout</button>
    </div>

    <div class="search-section">
      <input
        v-model="searchQuery"
        placeholder="Search manga by title..."
        @input="debouncedFetchManga"
        class="search-input"
      />
    </div>

    <!-- Main content container with side-by-side layout -->
    <div class="main-content">
      <div class="add-form-section">
        <h2>+ Add New Manga</h2>
        <form @submit.prevent="addManga" class="add-form" enctype="multipart/form-data">
          <input v-model="newManga.title" placeholder="Title (required, unique)" required />
          <input v-model="newManga.author" placeholder="Author" required />
          <input v-model="newManga.genre" placeholder="Genre (e.g., Action, Fantasy)" required />
          <textarea v-model="newManga.summary" placeholder="Summary" required></textarea>
          <input type="file" @change="onImageChange" accept="image/*" ref="fileInput" />
          <button type="submit" :disabled="isAdding">Add Manga</button>
        </form>
      </div>

      <div class="manga-list-section">
        <h2>Collection ({{ manga.length }} items)</h2>
        <div v-if="loading" class="loading">Loading manga...</div>
        <div v-else-if="manga.length === 0 && !searchQuery" class="empty">
          No manga in library yet. Add one on the left!
        </div>
        <div v-else-if="manga.length === 0" class="empty">No manga matches your search.</div>
        <div v-else class="manga-grid">
          <div
            v-for="item in manga"
            :key="item._id"
            class="manga-card"
            @click="openModal(item)"
            role="button"
            tabindex="0"
            @keydown.enter="openModal(item)"
          >
            <div class="card-item-container">
              <div class="card-overlay" v-if="item.imageUrl">
                <img :src="getImageUrl(item.imageUrl)" alt="Manga Image" />
              </div>
            </div>
            <h3>{{ item.title }}</h3>
            <p><strong>👤 Author:</strong> {{ item.author }}</p>
            <p><strong>🏷️ Genre:</strong> {{ item.genre }}</p>
            <p class="date"><small>Added: {{ formatDate(item.createdAt) }}</small></p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="modalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content" role="dialog" aria-modal="true" :aria-labelledby="'modalTitle'">
        <button class="modal-close-btn" @click="closeModal" aria-label="Close modal">×</button>
        <h2 id="modalTitle">{{ selectedManga.title }}</h2>
        <div class="modal-image" v-if="selectedManga.imageUrl">
          <img :src="getImageUrl(selectedManga.imageUrl)" alt="Manga Image" />
        </div>
        <p><strong>Author:</strong> {{ selectedManga.author }}</p>
        <p><strong>Genre:</strong> {{ selectedManga.genre }}</p>
        <p><strong>Summary:</strong></p>
        <p>{{ selectedManga.summary }}</p>
        <p class="date"><small>Added: {{ formatDate(selectedManga.createdAt) }}</small></p>
        <button @click="deleteManga(selectedManga._id)" class="delete-btn">🗑️ Delete</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios";

axios.defaults.baseURL = "http://localhost:5000/api";

export default {
  name: "MangaLibrary",
  data() {
    return {
      manga: [],
      searchQuery: "",
      newManga: {
        title: "",
        author: "",
        genre: "",
        summary: "",
        image: null,
      },
      loading: false,
      isAdding: false,
      debounceTimer: null,
      modalOpen: false,
      selectedManga: null,
    };
  },
  async mounted() {
    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    await this.fetchManga();
  },
  methods: {
    onImageChange(event) {
      const file = event.target.files[0];
      this.newManga.image = file ? file : null;
    },
    async fetchManga() {
      this.loading = true;
      try {
        const params = this.searchQuery ? { search: this.searchQuery } : {};
        const response = await axios.get("/manga", { params });
        this.manga = response.data;
      } catch (error) {
        console.error("Error fetching manga:", error);
        alert("Error loading manga. Ensure backend is running");
      }
      this.loading = false;
    },
    debouncedFetchManga() {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = setTimeout(() => this.fetchManga(), 300);
    },
    async addManga() {
      this.isAdding = true;
      try {
        const formData = new FormData();
        formData.append("title", this.newManga.title);
        formData.append("author", this.newManga.author);
        formData.append("genre", this.newManga.genre);
        formData.append("summary", this.newManga.summary);
        if (this.newManga.image) {
          formData.append("image", this.newManga.image);
        }
        await axios.post("/manga", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        this.newManga = {
          title: "",
          author: "",
          genre: "",
          summary: "",
          image: null,
        };
        this.$refs.fileInput.value = null;
        await this.fetchManga();
        alert("Manga added successfully!");
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.error || "Error adding manga");
      }
      this.isAdding = false;
    },
    async deleteManga(id) {
      if (confirm("Are you sure?")) {
        try {
          await axios.delete(`/manga/${id}`);
          await this.fetchManga();
          this.closeModal();
          alert("Manga deleted!");
        } catch (error) {
          console.error("Error deleting manga:", error);
          alert("Delete failed.");
        }
      }
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString();
    },
    logout() {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      delete axios.defaults.headers.common["Authorization"];
      this.manga = [];
      this.selectedManga = null;
      this.modalOpen = false;
      this.$router.push("/login");
    },
    getImageUrl(path) {
      if (!path) return "";
      return `http://localhost:5000${path}`;
    },
    openModal(manga) {
      this.selectedManga = manga;
      this.modalOpen = true;
      document.body.style.overflow = "hidden";
      document.body.style.height = "100vh";
    },
    closeModal() {
      this.modalOpen = false;
      this.selectedManga = null;
      document.body.style.overflow = "";
      document.body.style.height = "";
    },
  },
};
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden;
  font-family: 'Segoe UI', sans-serif;
}

#app {
  position: relative;
  background-image: url("@/assets/bookshelf-bg.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  height: 100vh;
  color: #09360c;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
#app::before {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 0;
}
#app > * {
  position: relative;
  z-index: 1;
}

/* Scrollable main area */
.main-content {
  display: flex;
  gap: 20px;
  flex: 1;
  overflow-y: auto;
  padding: 0 20px 40px;
  flex-wrap: wrap;
}

.header {
  display: flex;
  align-items: center;
  padding: 0 20px;
  background: rgba(0, 0, 0, 0.6);
  height: 60px;
  flex-shrink: 0;
}

.logo-icon {
  width: 40px;
  height: 50px;
  margin-right: 10px;
}
.logo-icon img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
h1 {
  flex-grow: 1;
  color: #087b9e;
  margin: 0;
  font-size: 1.5rem;
}
.logout-btn {
  background: #dc3545;
  border-radius: 6px;
  padding: 8px 16px;
  color: rgb(14, 94, 40);
  border: none;
  cursor: pointer;
  transition: background 0.3s;
  font-size: 14px;
}
.logout-btn:hover {
  background: #c82333;
}

.search-section {
  padding: 20px;
  flex-shrink: 0;
}
.search-input {
  width: 100%;
  padding: 12px;
  font-size: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  box-sizing: border-box;
  transition: border-color 0.3s;
}
.search-input:focus {
  outline: none;
  border-color: #007bff;
}

/* Form and list panels */
.add-form-section,
.manga-list-section {
  flex: 1;
  min-width: 350px;
  max-height: calc(100vh - 180px);
  overflow-y: auto;
  background: rgb(26, 97, 102);
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  color: #34495e;
  box-sizing: border-box;
}
.add-form-section h2,
.manga-list-section h2 {
  margin-top: 0;
}
.add-form input,
.add-form textarea {
  width: 100%;
  padding: 10px;
  margin-bottom: 15px;
  border: 1px solid #116330;
  border-radius: 6px;
  font-size: 14px;
}
.add-form textarea {
  height: 100px;
  resize: vertical;
}
.add-form button {
  padding: 12px 24px;
  background: #28a745;
  color: rgb(26, 134, 68);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
}
.add-form button:hover:not(:disabled) {
  background: #218838;
}
.add-form button:disabled {
  background: #6c757d;
  cursor: not-allowed;
}

.loading,
.empty {
  text-align: center;
  padding: 40px;
  color: #6c757d;
  font-style: italic;
}
.manga-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
.manga-card {
  padding: 20px;
  border-radius: 8px;
  background: #18ac93;
  border-left: 4px solid #007bff;
  cursor: pointer;
}
.manga-card:hover {
  background: #e2e6ea;
}
.manga-card h3 {
  margin: 0 0 10px 0;
  color: #007bff;
  font-size: 20px;
}
.manga-card p {
  margin: 8px 0;
  color: #495057;
}
.date {
  font-size: 12px;
  color: #adb5bd;
}
.card-item-container {
  height: 150px;
  overflow: hidden;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  margin-bottom: 15px;
}
.card-overlay img {
  width: 100%;
  height: 150px;
  object-fit: cover;
  border-radius: 4px 4px 0 0;
}
.delete-btn {
  padding: 8px 16px;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  margin-top: 10px;
}
.delete-btn:hover {
  background: #c82333;
}

/* Modal styles */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  padding: 20px;
}
.modal-content {
  background: white;
  color: #34495e;
  padding: 25px 30px;
  border-radius: 14px;
  max-width: 700px;
  max-height: 80vh;
  overflow-y: auto;
  position: relative;
}
.modal-close-btn {
  position: absolute;
  right: 15px;
  top: 10px;
  font-size: 26px;
  background: none;
  border: none;
  cursor: pointer;
  color: #34495e;
}
.modal-close-btn:hover {
  color: #007bff;
}
.modal-image img {
  max-width: 100%;
  border-radius: 8px;
  margin-bottom: 15px;
  display: block;
}
</style>
