# Mengaktifkan login Google

1. Buka https://console.firebase.google.com lalu **Create a project** (Analytics boleh dimatikan).
2. **Authentication → Get started → Sign-in method → Google → Enable → Save.**
3. **Authentication → Settings → Authorized domains → Add domain**: `chalidmudatsir.github.io`
4. **Firestore Database → Create database** (pilih lokasi Jakarta atau Singapura, mode production).
5. Di tab **Rules**, ganti semuanya dengan ini lalu **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /pemain/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

6. **Project settings (ikon roda gigi) → Your apps → ikon Web `</>`** → daftarkan app → salin `firebaseConfig`.
7. Isi `firebase-config.js`:

```js
export default {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  appId: "..."
};
```

`apiKey` ini memang boleh terlihat publik. Data pemain dijaga oleh Rules di langkah 5.
