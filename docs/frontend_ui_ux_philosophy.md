# Dokumentasi Front-End & Filosofi UI/UX

AION Intelligence sengaja dirancang secara radikal dari segi antarmuka dengan menolak tren pengembangan web modern yang "membengkak" (*bloated*).

## Filosofi 1: Nol Framework (Vanilla JS)
Tidak ada React, tidak ada Vue, tidak ada Angular, dan tidak ada bundler raksasa (Webpack).
- **Mengapa?** Karena aplikasi AI sudah memakan sumber daya komputasi yang masif di sisi Backend/GPU. Browser pengguna tidak boleh dibebani lagi oleh virtual DOM.
- **Dampak:** AION terbuka dalam waktu < 100 milidetik (*Zero-Latency*). Ini secara psikologis membuat pengguna merasa AI merespons dengan kecepatan peluru.

## Filosofi 2: Variabel CSS Murni untuk Tema
Perpindahan mode terang (*Light Mode*) dan gelap (*Dark Mode*) dikelola sepenuhnya di level CSS murni (menggunakan `:root`).
Tidak ada *state management* JavaScript yang memanipulasi DOM untuk warna.
```css
:root {
  --bg-main: #f8fafc;
  --text-main: #1e293b;
}

[data-theme="dark"] {
  --bg-main: #0f172a;
  --text-main: #f8fafc;
}
```

## Filosofi 3: Glassmorphism yang Elegan
AION didesain untuk merepresentasikan kecerdasan masa depan. Efek kaca buram (*Glassmorphism*) dicapai secara *native* di CSS menggunakan `backdrop-filter: blur(12px)`.
Desain ini memastikan bahwa lapisan antarmuka terasa melayang (mengambang) di atas Canvas *Knowledge Graph* yang berada di latar belakang.

## Filosofi 4: Interaksi Spasial (Drag-and-Drop)
AION dirancang agar tidak hanya menjadi sekadar kotak obrolan statis. 
Pengguna dimungkinkan untuk menyeret file (*drag and drop*) langsung ke dalam obrolan atau *workspace*, memberikan kesan bahwa AI berada di dimensi yang sama dengan lingkungan komputasi fisik pengguna.
