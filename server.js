// 1. Import library
require('dotenv').config();
const express = require('express');
const axios = require('axios'); // <-- BARU: Buat ngobrol ke YouTube
const cors = require('cors'); // <-- BARU: Buat izinin frontend

// 2. Inisialisasi
const app = express();
const PORT = 5001;
const apiKey = process.env.YOUTUBE_API_KEY;

// 3. Gunakan Middleware
app.use(cors()); // <-- BARU: Izinin semua 'Origin' (frontend)
app.use(express.json()); // <-- BARU: Biar server bisa baca JSON

// 4. Route 'Hello World' (masih ada)
app.get('/', (req, res) => {
  res.send('Halo, ini backend Spotify KW!');
});

// 5. ENDPOINT BARU: BUAT NYARI LAGU
app.get('/search', async (req, res) => {
  // Ambil kata kunci dari URL (contoh: /search?q=lany)
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ message: 'Kasih kata kuncinya, bodoh!' });
  }

  // URL buat 'nembak' YouTube API
  const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/search';

  try {
    // Pake axios buat minta data
    const response = await axios.get(YOUTUBE_API_URL, {
      params: {
        part: 'snippet',
        maxResults: 10, // Ambil 10 hasil aja
        q: query, // Kata kuncinya
        type: 'video', // Kita cuma mau video
        key: apiKey, // Kunci rahasia lu
      },
    });

    // YouTube ngasih data 'sampah'-nya banyak. Kita saring.
    const items = response.data.items;
    const songs = items.map(item => {
      return {
        id: item.id.videoId,
        title: item.snippet.title,
        channel: item.snippet.channelTitle,
        thumbnail: item.snippet.thumbnails.default.url,
      };
    });

    // Kirim balik data bersihnya
    res.json(songs);

  } catch (error) {
    console.error("Error pas ngambil data YouTube:", error.response.data);
    res.status(500).json({ message: 'Error dari server YouTube-nya' });
  }
});

// 6. Nyalain server
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});