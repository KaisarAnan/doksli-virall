import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Radio, Menu, X, ChevronRight, Eye, Heart, Share2, ExternalLink, ArrowLeft, ArrowUp, Home, Grid3X3, Volume2, VolumeX, Sun, Moon } from 'lucide-react';
import { supabase } from './supabase';
type LinkItem = {
    id: string;
    title: string;
    description: string | null;
    thumbnail_url: string | null;
    target_url: string;
    public_view_count: number;
    category_id: string | null;
};
type Category = {
    id: string;
    name: string;
    slug: string;
};
type SiteSetting = {
    setting_key: string;
    setting_value: unknown;
};
function getSetting<T>(settings: SiteSetting[], key: string, fallback: T): T {
    const setting = settings.find(item => item.setting_key === key);
    return setting ? (setting.setting_value as T) : fallback;
}
type Route = {
    path: string;
    page: string;
    slug?: string;
};
function getRoute(): Route {
    const path = window.location.pathname.replace(/\/+$/, '') || '/';
    const parts = path.split('/').filter(Boolean);
    if (path === '/')
        return { path, page: 'home' };
    if (path === '/search')
        return { path, page: 'search' };
    if (path === '/favorites')
        return { path, page: 'favorites' };
    if (path === '/kategori')
        return { path, page: 'categories' };
    if (parts[0] === 'kategori' && parts[1])
        return { path, page: 'category', slug: parts[1] };
    if (parts[0] === 'konten' && parts[1])
        return { path, page: 'detail', slug: parts[1] };
    return { path, page: 'notfound' };
}
type VisitorProfile = {
    visitor_id: string;
    nickname: string;
};
function readVisitor(): VisitorProfile | null {
    try {
        const saved = localStorage.getItem('vt-visitor');
        if (!saved)
            return null;
        const visitor = JSON.parse(saved);
        if (typeof visitor.visitor_id !== 'string' || typeof visitor.nickname !== 'string')
            return null;
        return visitor;
    }
    catch {
        return null;
    }
}
export default function App() {

const __uiTranslations: Record<string, string[]> = {
"Tingnan ang KUWENTO": ["Tingnan ang KUWENTO","Lihat CERITA","View STORY"],
"TINGNAN ANG KUWENTO": ["TINGNAN ANG KUWENTO","LIHAT CERITA","VIEW STORY"],
"Idagdag o alisin sa paborito": ["Idagdag o alisin sa paborito","Tambah atau hapus favorit","Add or remove favorite"],
"Belum ada konten di halaman ini.": ["Wala pang nilalaman sa pahinang ito.","Belum ada konten di halaman ini.","No content on this page yet."],
"Aktifkan atau matikan suara": ["I-on o i-off ang tunog","Aktifkan atau matikan suara","Toggle sound"],
"Tutup menu": ["Isara ang menu","Tutup menu","Close menu"],
"Tuklasin": ["Tuklasin","Jelajahi","Explore"],
"Lahat ng Kategorya": ["Lahat ng Kategorya","Semua Kategori","All Categories"],
"WELCOME SA TAMBAYAN.": ["WELCOME SA TAMBAYAN.","SELAMAT DATANG DI TAMBAYAN.","WELCOME TO THE HANGOUT."],
"Mga kuwento at paksang pinag-uusapan. Tuklasin ang mga bagong nilalaman dito.": ["Mga kuwento at paksang pinag-uusapan. Tuklasin ang mga bagong nilalaman dito.","Cerita dan topik yang sedang dibicarakan. Jelajahi konten terbaru di sini.","Stories and topics people are talking about. Discover new content here."],
"TUKLASIN • 02": ["TUKLASIN • 02","JELAJAHI • 02","EXPLORE • 02"],
"HANAPIN ANG GUSTO MO.": ["HANAPIN ANG GUSTO MO.","TEMUKAN YANG KAMU SUKA.","FIND WHAT YOU LIKE."],
"Tuklasin ang iba't ibang kategorya at hanapin ang kuwentong gusto mong basahin.": ["Tuklasin ang iba’t ibang kategorya at hanapin ang kuwentong gusto mong basahin.","Jelajahi berbagai kategori dan temukan cerita yang ingin kamu baca.","Explore different categories and find stories you want to read."],
"MADALING MANOOD • 03": ["MADALING MANOOD • 03","MUDAH DITONTON • 03","EASY TO WATCH • 03"],
"ISANG TAP LANG.": ["ISANG TAP LANG.","CUKUP SATU KETUKAN.","JUST ONE TAP."],
"Pumili ng post at pindutin ang Tonton para buksan ang link.": ["Pumili ng post at pindutin ang Panoorin para buksan ang link.","Pilih postingan lalu tekan Tonton untuk membuka tautan.","Choose a post and tap Watch to open the link."],
"Previous slide": ["Nakaraang slide","Slide sebelumnya","Previous slide"],
"Next slide": ["Susunod na slide","Slide berikutnya","Next slide"],
"PAUNAWA": ["PAUNAWA","PENGUMUMAN","ANNOUNCEMENT"],
"Tidak ada konten ditemukan.": ["Walang nahanap na nilalaman.","Tidak ada konten ditemukan.","No content found."],
"ANG IYONG ONLINE NA TAMBAYAN": ["ANG IYONG ONLINE NA TAMBAYAN","TEMPAT NONGKRONG ONLINE-MU","YOUR ONLINE HANGOUT"],
"Mga Kategorya": ["Mga Kategorya","Kategori","Categories"],
"Tingnan lahat": ["Tingnan lahat","Lihat semua","View all"],
"Wala pang kategorya.": ["Wala pang kategorya.","Belum ada kategori.","No categories yet."],
"PAKSA NGAYON": ["PAKSA NGAYON","TOPIK SAAT INI","TOPICS RIGHT NOW"],
"Popular Tags": ["Mga Sikat na Tag","Tag Populer","Popular Tags"],
"PINILI NG EDITOR": ["PINILI NG EDITOR","PILIHAN EDITOR","EDITOR’S CHOICE"],
"Featured Stories": ["Mga Tampok na Kuwento","Cerita Unggulan","Featured Stories"],
"tampok": ["tampok","unggulan","featured"],
"REKOMENDASYON NG EDITOR": ["REKOMENDASYON NG EDITOR","REKOMENDASI EDITOR","EDITOR’S PICKS"],
"Editor's Picks": ["Mga Pinili ng Editor","Pilihan Editor","Editor's Picks"],
"pinili": ["pinili","pilihan","picked"],
"PINAKAMARAMING PAGTINGIN": ["PINAKAMARAMING PAGTINGIN","PALING BANYAK DILIHAT","MOST VIEWED"],
"Trending Ngayon": ["Trending Ngayon","Sedang Tren","Trending Now"],
"MGA BAGONG NILALAMAN": ["MGA BAGONG NILALAMAN","KONTEN TERBARU","NEW CONTENT"],
"Bago": ["Bago","Terbaru","New"],
"konten": ["nilalaman","konten","content"],
"Aking mga Paborito": ["Aking mga Paborito","Favorit Saya","My Favorites"],
"Wala ka pang paborito": ["Wala ka pang paborito","Kamu belum punya favorit","You have no favorites yet"],
"Pindutin ang Paborito sa isang post para maidagdag ito rito.": ["Pindutin ang Paborito sa isang post para maidagdag ito rito.","Tekan Favorit pada postingan untuk menambahkannya di sini.","Tap Favorite on a post to add it here."],
"Mga Na-save": ["Mga Na-save","Tersimpan","Saved"],
"paborito": ["paborito","favorit","favorite"],
"CARI KONTEN": ["MAGHANAP NG NILALAMAN","CARI KONTEN","SEARCH CONTENT"],
"Ano ang gusto mong hanapin?": ["Ano ang gusto mong hanapin?","Apa yang ingin kamu cari?","What are you looking for?"],
"Ilagay ang pamagat ng nilalamang gusto mong makita.": ["Ilagay ang pamagat ng nilalamang gusto mong makita.","Masukkan judul konten yang ingin kamu temukan.","Enter the title of the content you want to find."],
"Isulat ang pamagat ng nilalaman...": ["Isulat ang pamagat ng nilalaman...","Tulis judul konten...","Enter a content title..."],
"Mga Resulta ng Paghahanap": ["Mga Resulta ng Paghahanap","Hasil Pencarian","Search Results"],
"Mag-type para magsimulang maghanap.": ["Mag-type para magsimulang maghanap.","Ketik untuk mulai mencari.","Type to start searching."],
"JELAJAHI": ["TUKLASIN","JELAJAHI","EXPLORE"],
"Pumili ng kategorya para makita ang mga nilalaman.": ["Pumili ng kategorya para makita ang mga nilalaman.","Pilih kategori untuk melihat konten.","Choose a category to view its content."],
"Wala pang kategorya": ["Wala pang kategorya","Belum ada kategori","No categories yet"],
"Kategori akan muncul di sini setelah ditambahkan melalui Admin.": ["Lalabas dito ang mga kategorya kapag naidagdag na sa Admin.","Kategori akan muncul di sini setelah ditambahkan melalui Admin.","Categories will appear here after being added through Admin."],
"Bumalik sa Tahanan": ["Bumalik sa Tahanan","Kembali ke Beranda","Back to Home"],
"KATEGORI": ["KATEGORYA","KATEGORI","CATEGORY"],
"Hindi makita ang kategorya": ["Hindi makita ang kategorya","Kategori tidak ditemukan","Category not found"],
"Mga nilalaman sa kategoryang ito.": ["Mga nilalaman sa kategoryang ito.","Konten dalam kategori ini.","Content in this category."],
"Kategori mungkin sudah tidak aktif atau alamatnya salah.": ["Maaaring hindi na aktibo ang kategorya o mali ang address nito.","Kategori mungkin sudah tidak aktif atau alamatnya salah.","The category may be inactive or its address is incorrect."],
"Belum ada konten": ["Wala pang nilalaman","Belum ada konten","No content yet"],
"Konten akan muncul di sini setelah ditambahkan melalui Admin.": ["Lalabas dito ang nilalaman kapag naidagdag na sa Admin.","Konten akan muncul di sini setelah ditambahkan melalui Admin.","Content will appear here after being added through Admin."],
"Bumalik": ["Bumalik","Kembali","Back"],
"Memuat detail konten...": ["Nilo-load ang detalye ng nilalaman...","Memuat detail konten...","Loading content details..."],
"Konten tidak ditemukan atau belum dipublikasikan.": ["Hindi makita ang nilalaman o hindi pa ito nailalathala.","Konten tidak ditemukan atau belum dipublikasikan.","Content not found or not published yet."],
"TUNGKOL SA NILALAMAN": ["TUNGKOL SA NILALAMAN","TENTANG KONTEN","ABOUT THIS CONTENT"],
"Walang paglalarawan para sa nilalamang ito.": ["Walang paglalarawan para sa nilalamang ito.","Tidak ada deskripsi untuk konten ini.","There is no description for this content."],
"pagtingin": ["pagtingin","dilihat","views"],
"Ano ang masasabi mo?": ["Ano ang masasabi mo?","Apa pendapatmu?","What do you think?"],
"Gusto ko": ["Gusto ko","Suka","Like"],
"Gustong-gusto": ["Gustong-gusto","Sangat suka","Love it"],
"Nakakatawa": ["Nakakatawa","Lucu","Funny"],
"Ibahagi": ["Ibahagi","Bagikan","Share"],
"Ibahagi sa WhatsApp": ["Ibahagi sa WhatsApp","Bagikan ke WhatsApp","Share on WhatsApp"],
"Panoorin": ["Panoorin","Tonton","Watch"],
"Walang ganitong pahina": ["Walang ganitong pahina","Halaman tidak ditemukan","Page not found"],
"Bumalik sa itaas": ["Bumalik sa itaas","Kembali ke atas","Back to top"],
"PANDUAN VIRALTAMBAYAN": ["GABAY SA VIRALTAMBAYAN","PANDUAN VIRALTAMBAYAN","VIRALTAMBAYAN GUIDE"],
"Maligayang pagdating!": ["Maligayang pagdating!","Selamat datang!","Welcome!"],
"Ito ang ViralTambayan. Dito makikita ang mga trending na kuwento at nilalaman.": ["Ito ang ViralTambayan. Dito makikita ang mga trending na kuwento at nilalaman.","Ini ViralTambayan. Di sini kamu bisa menemukan cerita dan konten yang sedang tren.","This is ViralTambayan. Discover trending stories and content here."],
"Gamitin ang search bar para hanapin ang kuwentong gusto mong makita.": ["Gamitin ang search bar para hanapin ang kuwentong gusto mong makita.","Gunakan kolom pencarian untuk menemukan cerita yang ingin kamu lihat.","Use the search bar to find the story you want to see."],
"Pumili ng kategorya para mas madaling makita ang paksang interesado ka.": ["Pumili ng kategorya para mas madaling makita ang paksang interesado ka.","Pilih kategori agar lebih mudah menemukan topik yang kamu minati.","Choose a category to find topics that interest you more easily."],
"Pindutin ang isang content card para buksan ang detalye nito.": ["Pindutin ang isang content card para buksan ang detalye nito.","Tekan kartu konten untuk membuka halaman detailnya.","Tap a content card to open its details."],
"Sa detail page, pindutin ang Panoorin upang buksan ang link ng nilalaman.": ["Sa detail page, pindutin ang Panoorin upang buksan ang link ng nilalaman.","Di halaman detail, tekan Tonton untuk membuka tautan konten.","On the detail page, tap Watch to open the content link."],
"Maghanap ng kuwento": ["Maghanap ng kuwento","Cari cerita","Find a story"],
"Pumili ng kategorya": ["Pumili ng kategorya","Pilih kategori","Choose a category"],
"Piliin ang nilalaman": ["Piliin ang nilalaman","Pilih konten","Choose content"],
"Panoorin ang kuwento": ["Panoorin ang kuwento","Tonton ceritanya","Watch the story"],
"HAKBANG": ["HAKBANG","LANGKAH","STEP"],
"Laktawan": ["Laktawan","Lewati","Skip"],
"Balik": ["Bumalik","Kembali","Back"],
"Tapos": ["Tapos na","Selesai","Done"],
"Susunod": ["Susunod","Berikutnya","Next"],
"Kategorya": ["Kategorya","Kategori","Categories"],
"Paborito": ["Paborito","Favorit","Favorites"],
"Ang iyong online na tambayan.": ["Ang iyong online na tambayan.","Tempat nongkrong online-mu.","Your online hangout."],
"Gagal menyimpan pengaturan: ": ["Hindi na-save ang mga setting: ","Gagal menyimpan pengaturan: ","Failed to save settings: "],
"Pengaturan website berhasil disimpan.": ["Matagumpay na na-save ang mga setting ng website.","Pengaturan website berhasil disimpan.","Website settings saved successfully."],
"Konten berhasil diperbarui.": ["Matagumpay na na-update ang nilalaman.","Konten berhasil diperbarui.","Content updated successfully."],
"Tautan berhasil disimpan sebagai draft.": ["Na-save ang link bilang draft.","Tautan berhasil disimpan sebagai draft.","Link saved as draft."],
"Sedang mengedit: ": ["Ini-edit ngayon: ","Sedang mengedit: ","Editing: "],
"Hapus konten ": ["Burahin ang nilalaman ","Hapus konten ","Delete content "],
"Konten berhasil dihapus.": ["Matagumpay na nabura ang nilalaman.","Konten berhasil dihapus.","Content deleted successfully."],
"Status publikasi diperbarui.": ["Na-update ang status ng publikasyon.","Status publikasi diperbarui.","Publication status updated."],
"Nama kategori wajib diisi.": ["Kailangang punan ang pangalan ng kategorya.","Nama kategori wajib diisi.","Category name is required."],
"Kategori berhasil diperbarui.": ["Matagumpay na na-update ang kategorya.","Kategori berhasil diperbarui.","Category updated successfully."],
"Kategori berhasil ditambahkan.": ["Matagumpay na naidagdag ang kategorya.","Kategori berhasil ditambahkan.","Category added successfully."],
"Status kategori diperbarui.": ["Na-update ang status ng kategorya.","Status kategori diperbarui.","Category status updated."],
"Kategori berhasil dihapus.": ["Matagumpay na nabura ang kategorya.","Kategori berhasil dihapus.","Category deleted successfully."],
"Format foto harus JPG, PNG, atau WebP.": ["JPG, PNG, o WebP lamang ang pinapayagang format ng larawan.","Format foto harus JPG, PNG, atau WebP.","Image format must be JPG, PNG, or WebP."],
"Ukuran foto maksimal 5 MB.": ["Hanggang 5 MB lamang ang laki ng larawan.","Ukuran foto maksimal 5 MB.","Maximum image size is 5 MB."],
"Foto siap diunggah.": ["Handa nang i-upload ang larawan.","Foto siap diunggah.","Image is ready to upload."],
"Sedang memproses foto 1:1...": ["Pinoproseso ang larawan 1:1...","Sedang memproses foto 1:1...","Processing 1:1 image..."],
"Gagal memproses foto.": ["Hindi naproseso ang larawan.","Gagal memproses foto.","Failed to process image."],
"Gagal membuat foto.": ["Hindi nagawa ang larawan.","Gagal membuat foto.","Failed to create image."],
"Foto berhasil diunggah dalam format 1:1 tanpa terpotong.": ["Matagumpay na na-upload ang larawan sa 1:1 na format nang hindi pinuputol.","Foto berhasil diunggah dalam format 1:1 tanpa terpotong.","Image uploaded successfully in 1:1 format without cropping."],
"Upload gagal: ": ["Nabigo ang pag-upload: ","Upload gagal: ","Upload failed: "],
"URL foto berhasil disalin.": ["Nakopya ang URL ng larawan.","URL foto berhasil disalin.","Image URL copied."],
"Gagal menyalin otomatis. Silakan salin URL dari kolom.": ["Hindi awtomatikong nakopya. Kopyahin ang URL mula sa field.","Gagal menyalin otomatis. Silakan salin URL dari kolom.","Automatic copy failed. Please copy the URL from the field."],
"Gagal memuat pengunjung: ": ["Hindi na-load ang mga bisita: ","Gagal memuat pengunjung: ","Failed to load visitors: "],
"Gagal mengambil view internal: ": ["Hindi makuha ang internal views: ","Gagal mengambil view internal: ","Failed to fetch internal views: "],
"Gagal memuat pengaturan: ": ["Hindi na-load ang mga setting: ","Gagal memuat pengaturan: ","Failed to load settings: "],
"Konfigurasi Supabase belum diisi.": ["Hindi pa naitatakda ang konfigurasyon ng Supabase.","Konfigurasi Supabase belum diisi.","Supabase configuration has not been set."],
"Silakan buat password baru.": ["Gumawa ng bagong password.","Silakan buat password baru.","Please create a new password."],
"Email pemulihan dikirim. Periksa kotak masuk dan folder Spam.": ["Naipadala ang recovery email. Tingnan ang inbox at Spam folder.","Email pemulihan dikirim. Periksa kotak masuk dan folder Spam.","Recovery email sent. Check your inbox and Spam folder."],
"Password berhasil diperbarui. Silakan masuk kembali.": ["Matagumpay na na-update ang password. Mag-sign in muli.","Password berhasil diperbarui. Silakan masuk kembali.","Password updated successfully. Please sign in again."],
"Password Baru": ["Bagong Password","Kata Sandi Baru","New Password"],
"Masukkan password baru untuk akun admin.": ["Ilagay ang bagong password para sa admin account.","Masukkan password baru untuk akun admin.","Enter a new password for the admin account."],
"Password baru": ["Bagong password","Kata sandi baru","New password"],
"Simpan Password Baru": ["I-save ang Bagong Password","Simpan Kata Sandi Baru","Save New Password"],
"PANGUNAHING MENU": ["PANGUNAHING MENU","MENU UTAMA","MAIN MENU"],
"Tingnan ang Website": ["Tingnan ang Website","Lihat Website","View Website"],
"Mag-logout": ["Mag-logout","{tr('Keluar')}","Log out"],
"Buksan ang menu": ["Buksan ang menu","Buka menu","Open menu"],
"Tutup pesan": ["Isara ang mensahe","Tutup pesan","Close message"],
"ADMIN PANEL": ["ADMIN PANEL","PANEL ADMIN","ADMIN PANEL"],
"Admin aktif": ["Aktibong Admin","Admin aktif","Admin active"],
"CONTROL CENTER": ["SENTRO NG KONTROL","PUSAT KONTROL","CONTROL CENTER"],
"Dashboard": ["Dashboard","Dashboard","Dashboard"],
"Ringkasan aktivitas website DoksliVirall.": ["Buod ng aktibidad ng website DoksliVirall.","Ringkasan aktivitas website DoksliVirall.","DoksliVirall website activity overview."],
"Tambah Konten": ["Magdagdag ng Nilalaman","Tambah Konten","Add Content"],
"Total Konten": ["Kabuuang Nilalaman","Total Konten","Total Content"],
"Semua konten tersimpan": ["Lahat ng naka-save na nilalaman","Semua konten tersimpan","All saved content"],
"Dipublikasikan": ["Nai-publish","Dipublikasikan","Published"],
"Konten tampil di publik": ["Nakikita sa publiko ang nilalaman","Konten tampil di publik","Content visible to the public"],
"Draft": ["Draft","Draft","Draft"],
"Belum dipublikasikan": ["Hindi pa nai-publish","Belum dipublikasikan","Not published yet"],
"Kategori Aktif": ["Aktibong Kategorya","Kategori Aktif","Active Categories"],
"kategori terdaftar": ["nakarehistrong kategorya","kategori terdaftar","registered categories"],
"Konten Terbaru": ["Pinakabagong Nilalaman","Konten Terbaru","Latest Content"],
"Daftar konten yang terakhir ditambahkan.": ["Listahan ng pinakabagong idinagdag na nilalaman.","Daftar konten yang terakhir ditambahkan.","Recently added content list."],
"Lihat semua": ["Tingnan lahat","Lihat semua","View all"],
"Belum ada konten.": ["Wala pang nilalaman.","Belum ada konten.","No content yet."],
"Total Klik Konten": ["Kabuuang Click ng Nilalaman","Total Klik Konten","Total Content Clicks"],
"Akumulasi jumlah klik pada semua konten.": ["Kabuuang bilang ng mga click sa lahat ng nilalaman.","Akumulasi jumlah klik pada semua konten.","Total clicks across all content."],
"CONTENT MANAGEMENT": ["PAMAMAHALA NG NILALAMAN","MANAJEMEN KONTEN","CONTENT MANAGEMENT"],
"Kelola Konten": ["Pamahalaan ang Nilalaman","Kelola Konten","Manage Content"],
"Tambah, edit, dan atur publikasi tautan.": ["Magdagdag, mag-edit, at mamahala ng publikasyon ng mga link.","Tambah, edit, dan atur publikasi tautan.","Add, edit, and manage link publishing."],
"Edit Konten": ["I-edit ang Nilalaman","Edit Konten","Edit Content"],
"Tambah Konten Baru": ["Magdagdag ng Bagong Nilalaman","Tambah Konten Baru","Add New Content"],
"Perbarui informasi konten.": ["I-update ang impormasyon ng nilalaman.","Perbarui informasi konten.","Update content information."],
"Konten baru akan disimpan sebagai draft.": ["Ang bagong nilalaman ay ise-save bilang draft.","Konten baru akan disimpan sebagai draft.","New content will be saved as a draft."],
"MODE EDIT": ["MODE NG PAG-EDIT","MODE EDIT","EDIT MODE"],
"Judul Konten": ["Pamagat ng Nilalaman","Judul Konten","Content Title"],
"Masukkan judul konten": ["Ilagay ang pamagat ng nilalaman","Masukkan judul konten","Enter content title"],
"URL Tujuan": ["Destination URL","URL Tujuan","Destination URL"],
"Deskripsi": ["Paglalarawan","Deskripsi","Description"],
"Deskripsi konten (opsional)": ["Paglalarawan ng nilalaman (opsyonal)","Deskripsi konten (opsional)","Content description (optional)"],
"URL Thumbnail": ["URL ng Thumbnail","URL Thumbnail","Thumbnail URL"],
"Jumlah View Publik": ["Bilang ng Public Views","Jumlah View Publik","Public View Count"],
"Contoh: 1000": ["Halimbawa: 1000","Contoh: 1000","Example: 1000"],
"Kategori": ["Kategorya","Kategori","Category"],
"Tanpa kategori": ["Walang kategorya","Tanpa kategori","No category"],
"Simpan Perubahan": ["I-save ang mga Pagbabago","Simpan Perubahan","Save Changes"],
"Simpan sebagai Draft": ["I-save bilang Draft","Simpan sebagai Draft","Save as Draft"],
"Batal Edit": ["Kanselahin ang Pag-edit","Batal Edit","Cancel Editing"],
"Daftar Konten": ["Listahan ng Nilalaman","Daftar Konten","Content List"],
"konten tersimpan.": ["nilalamang naka-save.","konten tersimpan.","content saved."],
"Internal:": ["Internal:","Internal:","Internal:"],
"Publik:": ["Publiko:","Publik:","Public:"],
"Klik:": ["Click:","Klik:","Clicks:"],
"Jadikan Draft": ["Gawing Draft","Jadikan Draft","Make Draft"],
"Publikasikan": ["I-publish","Publikasikan","Publish"],
"Hapus": ["Burahin","Hapus","Delete"],
"CATEGORY MANAGEMENT": ["PAMAMAHALA NG KATEGORYA","MANAJEMEN KATEGORI","CATEGORY MANAGEMENT"],
"Manajemen Kategori": ["Pamamahala ng Kategorya","Manajemen Kategori","Category Management"],
"Atur kategori yang tersedia di website publik.": ["Ayusin ang mga kategoryang makikita sa public website.","Atur kategori yang tersedia di website publik.","Manage categories available on the public website."],
"Edit Kategori": ["I-edit ang Kategorya","Edit Kategori","Edit Category"],
"Tambah Kategori": ["Magdagdag ng Kategorya","Tambah Kategori","Add Category"],
"Buat kategori untuk mengelompokkan konten.": ["Gumawa ng kategorya para pangkatin ang nilalaman.","Buat kategori untuk mengelompokkan konten.","Create categories to group content."],
"Nama Kategori": ["Pangalan ng Kategorya","Nama Kategori","Category Name"],
"Contoh: COSPLAY": ["Halimbawa: COSPLAY","Contoh: COSPLAY","Example: COSPLAY"],
"Deskripsi kategori (opsional)": ["Paglalarawan ng kategorya (opsyonal)","Deskripsi kategori (opsional)","Category description (optional)"],
"Daftar Kategori": ["Listahan ng mga Kategorya","Daftar Kategori","Category List"],
"kategori terdaftar.": ["nakarehistrong kategorya.","kategori terdaftar.","registered categories."],
"Aktif": ["Aktibo","Aktif","Active"],
"Nonaktif": ["Hindi Aktibo","Nonaktif","Inactive"],
"Nonaktifkan": ["I-deactivate","Nonaktifkan","Deactivate"],
"Aktifkan": ["I-activate","Aktifkan","Activate"],
"IMAGE HOSTING": ["PAGHO-HOST NG LARAWAN","IMAGE HOSTING","IMAGE HOSTING"],
"Foto to URL": ["Larawan sa URL","Foto ke URL","Image to URL"],
"Unggah foto dan dapatkan URL publik untuk thumbnail.": ["Mag-upload ng larawan at kumuha ng public URL para sa thumbnail.","Unggah foto dan dapatkan URL publik untuk thumbnail.","Upload an image and get a public URL for the thumbnail."],
"Upload Gambar": ["Mag-upload ng Larawan","Upload Gambar","Upload Image"],
"Format JPG, PNG, atau WebP. Maksimal 5 MB.": ["JPG, PNG, o WebP. Hanggang 5 MB lamang.","Format JPG, PNG, atau WebP. Maksimal 5 MB.","JPG, PNG, or WebP. Maximum 5 MB."],
"Pilih Foto dari Galeri": ["Pumili ng Larawan mula sa Gallery","Pilih Foto dari Galeri","Choose Photo from Gallery"],
"Preview foto yang akan diunggah": ["Preview ng larawang ia-upload","Preview foto yang akan diunggah","Preview of image to upload"],
"Mengunggah...": ["Nag-a-upload...","Mengunggah...","Uploading..."],
"Upload dan Buat URL": ["I-upload at Gumawa ng URL","Upload dan Buat URL","Upload and Create URL"],
"URL Foto Publik": ["Public URL ng Larawan","URL Foto Publik","Public Image URL"],
"Salin URL": ["Kopyahin ang URL","Salin URL","Copy URL"],
"Petunjuk": ["Mga Tagubilin","Petunjuk","Instructions"],
"Setelah URL berhasil dibuat, salin URL tersebut dan tempelkan pada kolom URL Thumbnail saat menambahkan konten.": ["Kapag nagawa na ang URL, kopyahin ito at i-paste sa URL Thumbnail kapag nagdaragdag ng nilalaman.","Setelah URL berhasil dibuat, salin URL tersebut dan tempelkan pada kolom URL Thumbnail saat menambahkan konten.","After the URL is created, copy it and paste it into the Thumbnail URL field when adding content."],
"COMMUNITY": ["KOMUNIDAD","KOMUNITAS","COMMUNITY"],
"Pengunjung": ["Mga Bisita","Pengunjung","Visitors"],
"Daftar profil dan aktivitas pengunjung ViralTambayan.": ["Listahan ng mga profile at aktibidad ng mga bisita sa ViralTambayan.","Daftar profil dan aktivitas pengunjung ViralTambayan.","Visitor profiles and activity on ViralTambayan."],
"Perbarui Data": ["I-refresh ang Data","Perbarui Data","Refresh Data"],
"Total Pengunjung": ["Kabuuang Bisita","Total Pengunjung","Total Visitors"],
"Profil terdaftar": ["Mga Rehistradong Profile","Profil terdaftar","Registered Profiles"],
"Tutorial Selesai": ["Natapos ang Tutorial","Tutorial Selesai","Tutorial Completed"],
"Pengunjung menyelesaikan panduan": ["Mga bisitang nakatapos ng gabay","Pengunjung menyelesaikan panduan","Visitors who completed the guide"],
"Nickname / Visitor ID": ["Nickname / Visitor ID","Nickname / Visitor ID","Nickname / Visitor ID"],
"Negara": ["Bansa","Negara","Country"],
"Bergabung": ["Sumali","Bergabung","Joined"],
"Terakhir Aktif": ["Huling Aktibo","Terakhir Aktif","Last Active"],
"Kunjungan": ["Mga Pagbisita","Kunjungan","Visits"],
"Tutorial": ["Gabay","Tutorial","Tutorial"],
"Tidak diketahui": ["Hindi alam","Tidak diketahui","Unknown"],
"Selesai": ["Tapos na","Selesai","Completed"],
"Belum selesai": ["Hindi pa tapos","Belum selesai","Not completed"],
"Belum ada data pengunjung atau akses database belum tersedia.": ["Wala pang datos ng bisita o hindi pa available ang database access.","Belum ada data pengunjung atau akses database belum tersedia.","No visitor data yet or database access is unavailable."],
"WEBSITE CONFIGURATION": ["KONFIGURASYON NG WEBSITE","KONFIGURASI WEBSITE","WEBSITE CONFIGURATION"],
"Pengaturan Website": ["Mga Setting ng Website","Pengaturan Website","Website Settings"],
"Atur konten unggulan dan informasi yang tampil di ViralTambayan.": ["Ayusin ang featured content at impormasyong ipinapakita sa ViralTambayan.","Atur konten unggulan dan informasi yang tampil di ViralTambayan.","Manage featured content and information displayed on ViralTambayan."],
"Pilih konten yang akan ditampilkan sebagai cerita unggulan.": ["Pumili ng nilalamang ipapakita bilang featured story.","Pilih konten yang akan ditampilkan sebagai cerita unggulan.","Choose content to display as featured stories."],
"Belum ada konten yang dipublikasikan.": ["Wala pang nailathalang nilalaman.","Belum ada konten yang dipublikasikan.","No published content yet."],
"Pilih konten pilihan editor. Pilihan ini terpisah dari Featured Stories.": ["Pumili ng nilalaman para sa Editor’s Picks. Hiwalay ito sa Featured Stories.","Pilih konten pilihan editor. Pilihan ini terpisah dari Featured Stories.","Choose editor-picked content. This is separate from Featured Stories."],
"Announcement": ["Anunsyo","Pengumuman","Announcement"],
"Atur pengumuman yang tampil di website publik.": ["Ayusin ang anunsyong makikita sa public website.","Atur pengumuman yang tampil di website publik.","Manage announcements displayed on the public website."],
"Tampilkan pengumuman": ["Ipakita ang Anunsyo","Tampilkan pengumuman","Show announcement"],
"Judul Pengumuman": ["Pamagat ng Anunsyo","Judul Pengumuman","Announcement Title"],
"Masukkan judul pengumuman": ["Ilagay ang pamagat ng anunsyo","Masukkan judul pengumuman","Enter announcement title"],
"Isi Pengumuman": ["Nilalaman ng Anunsyo","Isi Pengumuman","Announcement Message"],
"Masukkan isi pengumuman": ["Ilagay ang nilalaman ng anunsyo","Masukkan isi pengumuman","Enter announcement message"],
"Jenis Pengumuman": ["Uri ng Anunsyo","Jenis Pengumuman","Announcement Type"],
"Informasi": ["Impormasyon","Informasi","Information"],
"Sukses": ["Tagumpay","Sukses","Success"],
"Peringatan": ["Babala","Peringatan","Warning"],
"Penting": ["Mahalaga","Penting","Important"],
"Masukkan satu tag per baris. Tag juga boleh dipisahkan dengan koma.": ["Maglagay ng isang tag sa bawat linya. Maaari ring paghiwalayin gamit ang kuwit.","Masukkan satu tag per baris. Tag juga boleh dipisahkan dengan koma.","Enter one tag per line. Tags can also be separated by commas."],
"Daftar Tag Populer": ["Listahan ng mga Sikat na Tag","Daftar Tag Populer","Popular Tags List"],
"Trending\nViral\nEntertainment": ["Trending\nViral\nEntertainment","Trending\nViral\nEntertainment","Trending\nViral\nEntertainment"],
"Simpan Semua Pengaturan": ["I-save ang Lahat ng Setting","Simpan Semua Pengaturan","Save All Settings"],
"DoksliVirall Admin · Control Center": ["DoksliVirall Admin · Control Center","DoksliVirall Admin · Pusat Kontrol","DoksliVirall Admin · Control Center"]
,
  "Nickname harus 2 sampai 24 karakter.": ["Ang nickname ay dapat 2–24 na karakter.","Nickname harus 2 sampai 24 karakter.","Nickname must be 2–24 characters."],
  "Koneksi belum tersedia. Coba lagi nanti.": ["Hindi pa available ang koneksyon. Subukan muli mamaya.","Koneksi belum tersedia. Coba lagi nanti.","Connection is unavailable. Try again later."],
  "Profil tidak dapat disimpan di perangkat ini.": ["Hindi mai-save ang profile sa device na ito.","Profil tidak dapat disimpan di perangkat ini.","The profile could not be saved on this device."],
  "Hindi pa nakaayos ang koneksyon sa Supabase.": ["Hindi pa naka-configure ang koneksyon sa Supabase.","Koneksi Supabase belum dikonfigurasi.","The Supabase connection is not configured yet."],
  "Link berhasil disalin!": ["Matagumpay na nakopya ang link!","Link berhasil disalin!","Link copied successfully!"],
  "Pendaftaran gagal: ": ["Hindi nagtagumpay ang pagpaparehistro: ","Pendaftaran gagal: ","Registration failed: "],
  "VIRALTAMBAYAN • 01": ["VIRALTAMBAYAN • 01","VIRALTAMBAYAN • 01","VIRALTAMBAYAN • 01"],
  "WELCOME SA": ["MALIGAYANG","SELAMAT DATANG DI","WELCOME TO"],
  "TAMBAYAN.": ["TAMBAYAN.","TAMBAYAN.","TAMBAYAN."],
  "HANAPIN ANG": ["HANAPIN ANG","TEMUKAN","FIND WHAT"],
  "GUSTO MO.": ["GUSTO MO.","YANG KAMU SUKA.","YOU LOVE."],
  "ISANG TAP": ["ISANG TAP","SATU KETUKAN","JUST ONE TAP"],
  "LANG.": ["LANG.","SAJA.","AWAY."],
  "HANAPIN ANG GUSTO MO": ["HANAPIN ANG GUSTO MO","TEMUKAN YANG KAMU SUKA","FIND WHAT YOU LIKE"],
  "Top": ["Nangunguna","Teratas","Top"],
  "Mag-explore ng nilalaman": ["Tuklasin ang nilalaman","Jelajahi konten","Explore content"],
  "Navigasyon sa mobile": ["Navigasyon sa mobile","Navigasi seluler","Mobile navigation"],
  "· Ang iyong online na tambayan.": ["· Ang iyong online na tambayan.","· Tempat berkumpul online Anda.","· Your online hangout."],
  "Edit": ["I-edit","Edit","Edit"],
  "Belum ada kategori.": ["Wala pang kategorya.","Belum ada kategori.","No categories yet."],
  "DoksliVirall Admin": ["DoksliVirall Admin","Admin DoksliVirall","DoksliVirall Admin"],
  "Control Center": ["Sentro ng Kontrol","Pusat Kontrol","Control Center"],
  "https://alamat-tautan.com": ["https://address-link.com","https://alamat-tautan.com","https://link-address.com"],
  "https://alamat-gambar.com/foto.jpg": ["https://image-address.com/photo.jpg","https://alamat-gambar.com/foto.jpg","https://image-address.com/photo.jpg"],
  "Slide ": ["Slide ","Slide ","Slide "],
  "Keluar": ["Mag-log out", "Keluar", "Log out"],
  "Maghanap": ["Maghanap", "Cari", "Search"],
};
const tr = (value: string): string => {
  const translated = __uiTranslations[value];
  const index = language === 'id' ? 1 : language === 'en' ? 2 : 0;
  return translated ? translated[index] : value;
};


    const [language, setLanguage] = useState<'fil' | 'id' | 'en'>(() => {
        const v = localStorage.getItem('vt-language');
        return v === 'id' || v === 'en' ? v : 'fil';
    });
    useEffect(() => localStorage.setItem('vt-language', language), [language]);
    const words = {
        fil: ['Maligayang pagdating sa tambayan!', 'Ilagay ang iyong nickname upang makapasok.', 'Iyong nickname', 'Pumasok sa Tambayan', 'Nickname: 2–24 na karakter.', 'Wika'],
        id: ['Selamat datang di ViralTambayan!', 'Masukkan nickname untuk melanjutkan.', 'Nickname Anda', 'Masuk ke Tambayan', 'Nickname: 2–24 karakter.', 'Bahasa'],
        en: ['Welcome to ViralTambayan!', 'Enter your nickname to continue.', 'Your nickname', 'Enter Tambayan', 'Nickname: 2–24 characters.', 'Language']
    }[language];
    const ui = {
        fil: { home: 'Tahanan', search: 'Maghanap', logout: tr("Mag-logout"), confirmLogout: 'Sigurado ka bang gusto mong mag-logout?', searchPlaceholder: 'Maghanap ng nilalaman...', back: tr("Bumalik sa Tahanan"), menu: tr("Buksan ang menu"), theme: 'Palitan ang tema' },
        id: { home: 'Beranda', search: 'Cari', logout: 'Keluar', confirmLogout: 'Yakin ingin keluar dari ViralTambayan?', searchPlaceholder: 'Cari konten...', back: 'Kembali ke Beranda', menu: 'Buka menu', theme: 'Ubah tema' },
        en: { home: 'Home', search: 'Search', logout: 'Log out', confirmLogout: 'Are you sure you want to log out of ViralTambayan?', searchPlaceholder: 'Search content...', back: 'Back to Home', menu: 'Open menu', theme: 'Toggle theme' }
    }[language];
    const [visitor, setVisitor] = useState<VisitorProfile | null>(readVisitor);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [tutorialStep, setTutorialStep] = useState<number | null>(null);
    const returningVisitor = useRef(Boolean(readVisitor()));
    useEffect(() => {
        if (!visitor) {
            setTutorialStep(null);
            return;
        }
        const tutorialKey = `vt-tutorial-done:${visitor.visitor_id}`;
        setTutorialStep(localStorage.getItem(tutorialKey) === 'yes' ? null : 0);
    }, [visitor]);
    useEffect(() => {
        if (!visitor || !returningVisitor.current || !supabase)
            return;
        returningVisitor.current = false;
        void (async () => {
            try {
                const response = await fetch("/api/visitor-country", { cache: "no-store" });
                const result = await response.json();
                const { error } = await supabase.rpc("touch_visitor", {
                    p_visitor_id: visitor.visitor_id,
                    p_country_code: result.country_code
                });
                if (error)
                    console.error("Gagal memperbarui aktivitas:", error.message);
            }
            catch (error) {
                console.error("Deteksi negara gagal:", error);
            }
        })();
    }, [visitor]);
    const [nicknameInput, setNicknameInput] = useState('');
    async function loginVisitor() {
        const nickname = nicknameInput.trim();
        if (nickname.length < 2 || nickname.length > 24) {
            alert(tr('Nickname harus 2 sampai 24 karakter.'));
            return;
        }
        if (!supabase) {
            alert(tr('Koneksi belum tersedia. Coba lagi nanti.'));
            return;
        }
        const profile: VisitorProfile = {
            visitor_id: crypto.randomUUID(),
            nickname
        };
        let countryCode: string | null = null;
        try {
            const response = await fetch("/api/visitor-country", { cache: "no-store" });
            const result = await response.json();
            countryCode = result.country_code;
        }
        catch (error) {
            console.warn("Negara tidak terdeteksi:", error);
        }
        const { error } = await supabase.rpc("register_visitor", {
            p_visitor_id: profile.visitor_id,
            p_nickname: profile.nickname,
            p_country_code: countryCode
        });
        if (error) {
            console.error('Visitor registration failed:', error.message);
            alert(tr('Pendaftaran gagal: ') + error.message);
            return;
        }
        try {
            localStorage.setItem('vt-visitor', JSON.stringify(profile));
            setVisitor(profile);
            setNicknameInput('');
        }
        catch {
            alert(tr('Profil tidak dapat disimpan di perangkat ini.'));
        }
    }
    const [items, setItems] = useState<LinkItem[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [siteSettings, setSiteSettings] = useState<SiteSetting[]>([]);
    const announcement = getSetting<{
        enabled: boolean;
        title: string;
        message: string;
        type: string;
    }>(siteSettings, 'announcement', {
        enabled: false,
        title: '',
        message: '',
        type: 'info'
    });
    const popularTags = getSetting<string[]>(siteSettings, 'popular_tags', []);
    const featuredIds = getSetting<string[]>(siteSettings, 'featured_stories', []);
    const featuredItems = featuredIds
        .map(id => items.find(item => item.id === id))
        .filter((item): item is LinkItem => Boolean(item));
    const editorPickIds = getSetting<string[]>(siteSettings, 'editors_picks', []);
    const editorPickItems = editorPickIds
        .map(id => items.find(item => item.id === id))
        .filter((item): item is LinkItem => Boolean(item));
    const [route, setRoute] = useState<Route>(getRoute);
    const [query, setQuery] = useState('');
    const [favorites, setFavorites] = useState<string[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('vt-favorites') || '[]');
        }
        catch {
            return [];
        }
    });
    const [reactions, setReactions] = useState<Record<string, string>>(() => {
        try {
            return JSON.parse(localStorage.getItem('vt-reactions') || '{}');
        }
        catch {
            return {};
        }
    });
    const [menuOpen, setMenuOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [soundOn, setSoundOn] = useState(false);
    const [activeBanner, setActiveBanner] = useState(0);
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [theme, setTheme] = useState<'dark' | 'light'>(() => {
        try {
            return localStorage.getItem('vt-theme') === 'light' ? 'light' : 'dark';
        }
        catch {
            return 'dark';
        }
    });
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem('vt-theme', theme);
        }
        catch { }
    }, [theme]);
    function toggleTheme() {
        setTheme(current => current === 'dark' ? 'light' : 'dark');
    }
    useEffect(() => {
        const handleScroll = () => setShowBackToTop(window.scrollY > 350);
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    const bannerTouchStart = useRef(0);
    const audioRef = useRef<AudioContext | null>(null);
    const ambientRef = useRef<{ oscillators: OscillatorNode[]; gain: GainNode } | null>(null);
    useEffect(() => {
        const timer = window.setInterval(() => {
            setActiveBanner(current => (current + 1) % 3);
        }, 5000);
        return () => window.clearInterval(timer);
    }, []);
    function navigate(path: string) {
        if (window.location.pathname !== path)
            window.history.pushState({}, '', path);
        setRoute(getRoute());
        setMenuOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    function playSound() {
        if (!soundOn)
            return;
        try {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            if (!AudioContextClass)
                return;
            const ctx = audioRef.current || new AudioContextClass();
            audioRef.current = ctx;
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(620, ctx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.07);
            gain.gain.setValueAtTime(0.045, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
            oscillator.connect(gain);
            gain.connect(ctx.destination);
            oscillator.start();
            oscillator.stop(ctx.currentTime + 0.12);
        }
        catch {
            // Audio is optional.
        }
    }
    async function toggleAmbientSound() {
        if (!soundOn) {
            try {
                const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
                if (!AudioContextClass) return;
                const ctx = audioRef.current || new AudioContextClass();
                audioRef.current = ctx;
                if (ctx.state === 'suspended') await ctx.resume();

                const master = ctx.createGain();
                master.gain.setValueAtTime(0, ctx.currentTime);
                master.gain.linearRampToValueAtTime(0.012, ctx.currentTime + 1.8);
                master.connect(ctx.destination);

                const first = ctx.createOscillator();
                const second = ctx.createOscillator();
                first.type = 'sine';
                second.type = 'sine';
                first.frequency.setValueAtTime(110, ctx.currentTime);
                second.frequency.setValueAtTime(164.81, ctx.currentTime);

                const firstGain = ctx.createGain();
                const secondGain = ctx.createGain();
                firstGain.gain.value = 0.65;
                secondGain.gain.value = 0.35;
                first.connect(firstGain);
                second.connect(secondGain);
                firstGain.connect(master);
                secondGain.connect(master);
                first.start();
                second.start();

                ambientRef.current = { oscillators: [first, second], gain: master };
                setSoundOn(true);
            }
            catch (error) {
                console.warn('Ambient sound tidak dapat dimulai:', error);
                setSoundOn(false);
            }
        }
        else {
            const ambient = ambientRef.current;
            if (ambient) {
                const ctx = audioRef.current;
                if (ctx) {
                    ambient.gain.gain.cancelScheduledValues(ctx.currentTime);
                    ambient.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
                    window.setTimeout(() => {
                        ambient.oscillators.forEach(oscillator => {
                            try { oscillator.stop(); } catch { }
                        });
                        try { ambient.gain.disconnect(); } catch { }
                    }, 1000);
                }
                ambientRef.current = null;
            }
            setSoundOn(false);
        }
    }

    function go(path: string) {
        playSound();
        navigate(path);
    }
    useEffect(() => {
        const handleBack = () => {
            setRoute(getRoute());
            setMenuOpen(false);
        };
        window.addEventListener('popstate', handleBack);
        return () => window.removeEventListener('popstate', handleBack);
    }, []);
    useEffect(() => {
        let active = true;
        async function loadData() {
            if (!supabase) {
                setError(tr('Hindi pa nakaayos ang koneksyon sa Supabase.'));
                setLoading(false);
                return;
            }
            const [linksResult, categoriesResult] = await Promise.all([
                supabase.from('links')
                    .select('id,title,description,thumbnail_url,target_url,public_view_count,category_id')
                    .eq('is_published', true)
                    .order('created_at', { ascending: false }),
                supabase.from('categories')
                    .select('id,name,slug')
                    .eq('is_active', true)
                    .order('name', { ascending: true })
            ]);
            if (!active)
                return;
            if (linksResult.error)
                setError(linksResult.error.message);
            else
                setItems((linksResult.data || []) as LinkItem[]);
            if (categoriesResult.error)
                console.error(categoriesResult.error.message);
            else
                setCategories((categoriesResult.data || []) as Category[]);
            const settingsResult = await supabase.from('site_settings')
                .select('setting_key,setting_value')
                .eq('is_public', true);
            if (settingsResult.error)
                console.error(settingsResult.error.message);
            else
                setSiteSettings((settingsResult.data || []) as SiteSetting[]);
            setLoading(false);
        }
        loadData();
        return () => { active = false; };
    }, []);
    const currentCategory = categories.find(category => category.slug === route.slug);
    const currentItem = items.find(item => item.id === route.slug);
    const viewedItemRef = useRef<string | null>(null);
    useEffect(() => {
        if (route.page !== 'detail') {
            viewedItemRef.current = null;
            return;
        }
        if (!supabase || !currentItem || viewedItemRef.current === currentItem.id)
            return;
        viewedItemRef.current = currentItem.id;
        void supabase.rpc('increment_link_internal_view', {
            p_link_id: currentItem.id
        }).then(({ error }) => {
            if (error)
                console.error('Hindi naitala ang view:', error.message);
        });
    }, [route.page, currentItem?.id]);
    const searchResults = useMemo(() => {
        const keyword = query.trim().toLowerCase();
        if (!keyword)
            return [];
        return items.filter(item => item.title.toLowerCase().includes(keyword));
    }, [items, query]);
    const categoryItems = currentCategory
        ? items.filter(item => item.category_id === currentCategory.id)
        : [];
    const trendingItems = useMemo(() => [...items]
        .sort((a, b) => Number(b.public_view_count || 0) - Number(a.public_view_count || 0))
        .slice(0, 4), [items]);
    function toggleFavorite(id: string) {
        setFavorites(current => {
            const next = current.includes(id)
                ? current.filter(itemId => itemId !== id)
                : [...current, id];
            localStorage.setItem('vt-favorites', JSON.stringify(next));
            return next;
        });
    }
    function setItemReaction(id: string, reaction: string) {
        setReactions(current => {
            const next = { ...current };
            if (next[id] === reaction)
                delete next[id];
            else
                next[id] = reaction;
            localStorage.setItem('vt-reactions', JSON.stringify(next));
            return next;
        });
    }
    async function shareItem(item: LinkItem) {
        const url = window.location.origin + '/konten/' + item.id;
        try {
            if (navigator.share) {
                await navigator.share({ title: item.title, text: item.description || item.title, url });
            }
            else if (navigator.clipboard) {
                await navigator.clipboard.writeText(url);
                alert(tr('Link berhasil disalin!'));
            }
            else {
                window.open('https://wa.me/?text=' + encodeURIComponent(item.title + ' ' + url), '_blank');
            }
        }
        catch (error) {
            if (error instanceof Error && error.name !== 'AbortError') {
                window.open('https://wa.me/?text=' + encodeURIComponent(item.title + ' ' + url), '_blank');
            }
        }
    }
    function shareWhatsApp(item: LinkItem) {
        const url = window.location.origin + '/konten/' + item.id;
        const text = item.title + ' ' + url;
        window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener,noreferrer');
    }
    function openLink(item: LinkItem) {
        window.open(item.target_url, '_blank', 'noopener,noreferrer');
        if (supabase) {
            void supabase.rpc('increment_link_click', { link_id: item.id });
        }
    }
    function Skeletons() {
        return (<div className="cards">
        {Array.from({ length: 4 }).map((_, i) => (<div className="skeleton-card" key={i}>
            <div className="skeleton skeleton-image"/>
            <div className="skeleton-konten">
              <div className="skeleton skeleton-line"/>
              <div className="skeleton skeleton-line short"/>
              <div className="skeleton skeleton-button"/>
            </div>
          </div>))}
      </div>);
    }
    function Card({ item }: {
        item: LinkItem;
    }) {
        return (<article className="card">
        <button className="card-image" onClick={() => go(`/konten/${item.id}`)} aria-label={`Tingnan ang ${item.title}`}>
          {item.thumbnail_url ? (<img src={item.thumbnail_url} alt={item.title} loading="lazy"/>) : (<div className="thumb-placeholder"><Radio size={28}/></div>)}
          <span className="image-label">{tr("TINGNAN ANG KUWENTO")} <ChevronRight size={13}/></span>
        </button>
        <div className="card-body">
          <h3>{item.title}</h3>
          <p>{item.description || 'Buksan ang post para makita ang buong detalye.'}</p>
          <div className="card-views">
            <Eye size={14}/>
            <span>{Number(item.public_view_count || 0).toLocaleString('en-PH')} {tr("pagtingin")}</span>
          </div>
          <div className="card-actions">
            <button className={favorites.includes(item.id) ? 'favorite-button active' : 'favorite-button'} onClick={() => toggleFavorite(item.id)} aria-label={tr("Idagdag o alisin sa paborito")} aria-pressed={favorites.includes(item.id)}>
              <Heart size={16} fill={favorites.includes(item.id) ? 'currentColor' : 'none'}/>
              {favorites.includes(item.id) ? 'Naka-save' : tr("Paborito")}
            </button>
            <button className="share-button" onClick={() => shareItem(item)}>
              <Share2 size={16}/> {tr("Ibahagi")}
            </button>
          </div>
          <button className="watch-button" onClick={() => go(`/konten/${item.id}`)}>
            {tr("Panoorin")} <ChevronRight size={15}/>
          </button>
        </div>
      </article>);
    }
    function Cards({ data }: {
        data: LinkItem[];
    }) {
        if (loading)
            return <Skeletons />;
        if (error)
            return <p className="notice">{error}</p>;
        if (!data.length)
            return <p className="notice">{tr("Belum ada konten di halaman ini.")}</p>;
        return <div className="cards">{data.map(item => <Card key={item.id} item={item}/>)}</div>;
    }
    function PageTitle({ eyebrow, title, description }: {
        eyebrow: string;
        title: string;
        description?: string;
    }) {
        return (<div className="page-title">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p className="sub">{description}</p>}
      </div>);
    }
    if (!visitor) {
        return (<main className="shell">
        <section className="visitor-login-stage" style={{
                minHeight: "100vh",
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px'
            }}>
          <form onSubmit={(event) => {
                event.preventDefault();
                void loginVisitor();
            }} className="visitor-login-card">
            <div className="visitor-login-top">
              <span className="visitor-login-mark">◉</span>
              <label className="visitor-language">{words[5]}
                <select value={language} onChange={e => setLanguage(e.target.value as 'fil' | 'id' | 'en')}>
                  <option value="fil">Filipino</option>
                  <option value="id">Indonesia</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            <h1 className="visitor-login-title">Viral<span>Tambayan</span></h1>
            <p className="visitor-login-desc">{words[0]}<br />{words[1]}</p>
            <input value={nicknameInput} onChange={(event) => setNicknameInput(event.target.value)} placeholder={words[2]} minLength={2} maxLength={24} required autoComplete="nickname" style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '15px',
                borderRadius: '12px',
                border: '1px solid #303945',
                background: '#101216',
                color: '#E0E3E7',
                fontSize: '16px',
                marginBottom: '14px'
            }}/>
            <button type="submit" className="watch-button" style={{ width: '100%', justifyContent: 'center' }}>
              {words[3]} <ChevronRight size={17}/>
            </button>
            <small style={{ display: 'block', marginTop: '18px', color: '#929BA6' }}>
              {words[4]}
            </small>
          </form>
        </section>
      </main>);
    }
    return (<main className="shell">
      <nav className="nav">
          <button className="theme-toggle" onClick={toggleTheme} aria-label={ui.theme} title={ui.theme}>
            {theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        <button className="brand" onClick={() => go('/')}>
          <span className="brand-icon"><Radio size={22}/></span>
          <span>Viral<span className="brand-accent">Tambayan</span></span>
        </button>

        <div className="nav-actions">
          <button className="nav-link" onClick={() => go('/')}>{ui.home}</button>
          <button className="nav-link" onClick={() => go('/search')}>{ui.search}</button>
          <button className="nav-link" onClick={() => {
            setMenuOpen(false);
            setShowLogoutConfirm(true);
          }}>
            {tr("Keluar")}
          </button>
          <button className="sound-button" onClick={() => { void toggleAmbientSound(); }} aria-label={tr("Aktifkan atau matikan suara")}>
            {soundOn ? <Volume2 size={18}/> : <VolumeX size={18}/>}
          </button>
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={ui.menu}>
            {menuOpen ? <X size={20}/> : <Menu size={20}/>}
          </button>
        </div>
      </nav>

      {menuOpen && (<>
          <button className="menu-backdrop" onClick={() => setMenuOpen(false)} aria-label={tr("Tutup menu")}/>
          <aside className="category-menu">
            <div className="menu-heading">
              <h3>{tr("Tuklasin")}</h3>
              <button className="menu-close" onClick={() => setMenuOpen(false)}><X size={18}/></button>
            </div>
            <button className="category-option" onClick={() => go('/')}>{ui.home} <ChevronRight size={16}/></button>
            <button className="category-option" onClick={() => go('/search')}>{ui.search} <ChevronRight size={16}/></button>
            <button className="category-option" onClick={() => go('/kategori')}>{tr("Lahat ng Kategorya")} <ChevronRight size={16}/></button>
            {categories.map(category => (<button className="category-option" key={category.id} onClick={() => go(`/kategori/${category.slug}`)}>
                {category.name}<ChevronRight size={16}/>
              </button>))}
          </aside>
        </>)}

      <div key={route.path} className="page-transition">
        {route.page === 'home' && (<>

            <section className="home-banner" onTouchStart={event => { bannerTouchStart.current = event.touches[0].clientX; }} onTouchEnd={event => { const distance = event.changedTouches[0].clientX - bannerTouchStart.current; if (Math.abs(distance) > 45)
            setActiveBanner(current => (current + (distance < 0 ? 1 : 2)) % 3); }}>
              <div className="banner-track" style={{ transform: "translateX(-" + (activeBanner * 100) + "%)" }}>
                <article className="banner-slide banner-one">
                  <span className="banner-kicker">{tr("VIRALTAMBAYAN • 01")}</span>
                  <h2>{tr("WELCOME SA")} <em>{tr("TAMBAYAN.")}</em></h2>
                  <p>{tr("Mga kuwento at paksang pinag-uusapan. Tuklasin ang mga bagong nilalaman dito.")}</p>
                </article>
                <article className="banner-slide banner-two">
                  <span className="banner-kicker">{tr("TUKLASIN \u2022 02")}</span>
                  <h2>{tr("HANAPIN ANG")} <em>{tr("GUSTO MO.")}</em></h2>
                  <p>{tr("Tuklasin ang iba't ibang kategorya at hanapin ang kuwentong gusto mong basahin.")}</p>
                </article>
                <article className="banner-slide banner-three">
                  <span className="banner-kicker">{tr("MADALING MANOOD \u2022 03")}</span>
                  <h2>{tr("ISANG TAP")} <em>{tr("LANG.")}</em></h2>
                  <p>{tr("Pumili ng post at pindutin ang Tonton para buksan ang link.")}</p>
                </article>
              </div>
              <div className="banner-controls">
                <div className="banner-dots">
                  {[0, 1, 2].map(index => (<button key={index} type="button" className={activeBanner === index ? 'active' : ''} aria-label={'Slide ' + (index + 1)} onClick={() => setActiveBanner(index)}/>))}
                </div>
                <div className="banner-arrows">
                  <button type="button" aria-label={tr("Previous slide")} onClick={() => setActiveBanner(current => (current + 2) % 3)}>‹</button>
                  <button type="button" aria-label={tr("Next slide")} onClick={() => setActiveBanner(current => (current + 1) % 3)}>›</button>
                </div>
              </div>
            </section>

            {announcement.enabled && announcement.title && (<section className="announcement-banner" aria-live="polite">
                <span className="announcement-label">{tr("PAUNAWA")}</span>
                <div className="announcement-content">
                  <h3>{announcement.title}</h3>
                  {announcement.message && <p>{announcement.message}</p>}
                </div>
              </section>)}

            <section className="hero">
              <div className="hero-decoration">VT.</div>
              <div className="hero-copy">
                
                
                
                <form className="search-entry" onSubmit={event => { event.preventDefault(); go('/search'); }}>
                  <Search size={19}/>
                  <input value={query} onChange={event => setQuery(event.target.value)} placeholder={ui.searchPlaceholder} aria-label={ui.search}/>
                  <button type="submit" aria-label={tr("Maghanap")}><ChevronRight size={19}/></button>
                </form>
                {query.trim() && (<div className="home-search-results">
                    {searchResults.length ? searchResults.slice(0, 6).map(item => (<button key={item.id} className="home-search-result" onClick={() => go(`/konten/${item.id}`)}>
                        <Search size={16}/><span>{item.title}</span><ChevronRight size={16}/>
                      </button>)) : <p className="home-search-empty">{tr("Tidak ada konten ditemukan.")}</p>}
                  </div>)}
              </div>
              <div className="hero-stamp"><Radio size={17}/> {tr("ANG IYONG ONLINE NA TAMBAYAN")}</div>
            </section>

            <section className="collection">
              <div className="section-head">

                <div><span className="eyebrow">{tr("HANAPIN ANG GUSTO MO")}</span><h2>{tr("Mga Kategorya")}<span className="red-dot">.</span></h2></div>
                <button className="text-link" onClick={() => go('/kategori')}>{tr("Tingnan lahat")} <ChevronRight size={15}/></button>
              </div>
              <div className="category-chips">
                {categories.map(category => (<button key={category.id} className="category-chip" onClick={() => go(`/kategori/${category.slug}`)}>
                    {category.name}<span>↗</span>
                  </button>))}
                {!categories.length && <span className="muted">{tr("Wala pang kategorya.")}</span>}
              </div>
            </section>

            {popularTags.length > 0 && (<section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">{tr("PAKSA NGAYON")}</span>
                    <h2>{tr("Popular Tags")}<span className="red-dot">.</span></h2>
                  </div>
                </div>
                <div className="popular-tags">
                  {popularTags.map((tag, index) => (<button key={tag + index} className="popular-tag" onClick={() => { setQuery(tag); go('/search'); }}>
                      #{tag}
                    </button>))}
                </div>
              </section>)}

            {featuredItems.length > 0 && (<section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">{tr("PINILI NG EDITOR")}</span>
                    <h2>{tr("Featured Stories")}<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">{featuredItems.length} {tr("tampok")}</span>
                </div>
                <Cards data={featuredItems}/>
              </section>)}

            {editorPickItems.length > 0 && (<section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">{tr("REKOMENDASYON NG EDITOR")}</span>
                    <h2>{tr("Editor's Picks")}<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">{editorPickItems.length} {tr("pinili")}</span>
                </div>
                <Cards data={editorPickItems}/>
              </section>)}

            {trendingItems.length > 0 && (<section className="collection">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">{tr("PINAKAMARAMING PAGTINGIN")}</span>
                    <h2>{tr("Trending Ngayon")}<span className="red-dot">.</span></h2>
                  </div>
                  <span className="count">{tr("Top")} {trendingItems.length}</span>
                </div>
                <Cards data={trendingItems}/>
              </section>)}

            <section className="collection">
              <div className="section-head">
                <div>

            <span className="eyebrow">{tr("MGA BAGONG NILALAMAN")}</span><h2>{tr("Bago")}<span className="red-dot">.</span></h2></div>
                <span className="count">{items.length} {tr("konten")}</span>
              </div>
              <Cards data={items.slice(0, 8)}/>
            </section>
          </>)}

        {route.page === 'favorites' && (<section className="page-section">
            <PageTitle eyebrow="NATIPID NA NILALAMAN" title={tr("Aking mga Paborito")} description="Dito makikita ang lahat ng nilalamang iyong na-save."/>
            {loading ? (<Skeletons />) : favorites.length === 0 ? (<div className="category-empty">
                <div className="category-empty-icon"><Heart size={27}/></div>
                <h3>{tr("Wala ka pang paborito")}</h3>
                <p>{tr("Pindutin ang Paborito sa isang post para maidagdag ito rito.")}</p>
                <button className="watch-button" onClick={() => go('/')}>
                  
                  {tr("Mag-explore ng nilalaman")} <ChevronRight size={16}/>
                </button>
              </div>) : (<>
                <div className="section-head">
                  <h2>{tr("Mga Na-save")}</h2>
                  <span className="count">{favorites.length} {tr("paborito")}</span>
                </div>
                <Cards data={items.filter(item => favorites.includes(item.id))}/>
              </>)}
          </section>)}

        {route.page === 'search' && (<section className="page-section">
            <PageTitle eyebrow={tr("CARI KONTEN")} title={tr("Ano ang gusto mong hanapin?")} description={tr("Ilagay ang pamagat ng nilalamang gusto mong makita.")}/>
            <label className="search search-page">
              <Search size={18}/>
              <input value={query} onChange={event => setQuery(event.target.value)} placeholder={tr("Isulat ang pamagat ng nilalaman...")} autoFocus/>
              {query && <button className="clear-search" onClick={() => setQuery('')}>×</button>}
            </label>
            <div className="section-head"><h2>{tr("Mga Resulta ng Paghahanap")}</h2><span className="count">{searchResults.length} {tr("konten")}</span></div>
            {!query.trim() ? <p className="notice">{tr("Mag-type para magsimulang maghanap.")}</p> : <Cards data={searchResults}/>}
          </section>)}

        {route.page === 'categories' && (<section className="page-section">
            <PageTitle eyebrow={tr("JELAJAHI")} title={tr("Lahat ng Kategorya")} description={tr("Pumili ng kategorya para makita ang mga nilalaman.")}/>
            <div className="category-list">
              {categories.map(category => (<button key={category.id} className="category-row" onClick={() => go(`/kategori/${category.slug}`)}>
                  <span><Grid3X3 size={17}/> {category.name}</span><ChevronRight size={18}/>
                </button>))}
              {!categories.length && <div className="category-empty">
                <div className="category-empty-icon"><Grid3X3 size={27}/></div>
                <h3>{tr("Wala pang kategorya")}</h3>
                <p>{tr("Kategori akan muncul di sini setelah ditambahkan melalui Admin.")}</p>
              </div>}
            </div>
          </section>)}

        {route.page === 'category' && (<section className="page-section">
            <button className="back-button" onClick={() => go('/kategori')}><ArrowLeft size={16}/> {tr("Lahat ng Kategorya")}</button>
            <PageTitle eyebrow={tr("KATEGORI")} title={currentCategory?.name || tr("Hindi makita ang kategorya")} description={tr("Mga nilalaman sa kategoryang ito.")}/>
            {!currentCategory ? (<div className="category-empty">
                <div className="category-empty-icon"><Grid3X3 size={27}/></div>
                <h3>{tr("Hindi makita ang kategorya")}</h3>
                <p>{tr("Kategori mungkin sudah tidak aktif atau alamatnya salah.")}</p>
                <button className="watch-button" onClick={() => go('/kategori')}>{tr("Tingnan lahat")} <ChevronRight size={16}/></button>
              </div>) : loading ? <Skeletons /> : categoryItems.length === 0 ? (<div className="category-empty">
                <div className="category-empty-icon"><Radio size={27}/></div>
                <h3>{tr("Belum ada konten")}</h3>
                <p>{tr("Konten akan muncul di sini setelah ditambahkan melalui Admin.")}</p>
              </div>) : <Cards data={categoryItems}/>}
          </section>)}

        {route.page === 'detail' && (<section className="page-section">
            <button className="back-button" onClick={() => window.history.length > 1 ? window.history.back() : go('/')}>
              <ArrowLeft size={16}/> {tr("Bumalik")}
            </button>
            {!currentItem ? (<p className="notice">{loading ? tr("Memuat detail konten...") : tr("Konten tidak ditemukan atau belum dipublikasikan.")}</p>) : (<article className="detail-card">
                {currentItem.thumbnail_url && (<div className="detail-image-wrap">
                    <img className="detail-image" src={currentItem.thumbnail_url} alt={currentItem.title}/>
                  </div>)}
                <span className="eyebrow">{tr("TUNGKOL SA NILALAMAN")}</span>
                <h1>{currentItem.title}</h1>
                <p>{currentItem.description || tr("Walang paglalarawan para sa nilalamang ito.")}</p>
                <div className="detail-views"><Eye size={16}/><span>{Number(currentItem.public_view_count || 0).toLocaleString('en-PH')} {tr("pagtingin")}</span></div>
                <div className="detail-reactions">
                  <span className="reaction-label">{tr("Ano ang masasabi mo?")}</span>
                  <div className="reaction-options">
                    {[
                    { value: 'like', emoji: '👍', label: tr("Gusto ko") },
                    { value: 'love', emoji: '❤️', label: tr("Gustong-gusto") },
                    { value: 'fun', emoji: '😂', label: tr("Nakakatawa") }
                ].map(reaction => (<button key={reaction.value} className={reactions[currentItem.id] === reaction.value ? 'reaction-button active' : 'reaction-button'} onClick={() => setItemReaction(currentItem.id, reaction.value)} aria-pressed={reactions[currentItem.id] === reaction.value} aria-label={reaction.label}>
                        {reaction.emoji}
                      </button>))}
                  </div>
                </div>
                <div className="detail-share">
                  <button className="share-button" onClick={() => shareItem(currentItem)}>
                    <Share2 size={16}/> {tr("Ibahagi")}
                  </button>
                  <button className="whatsapp-button" onClick={() => shareWhatsApp(currentItem)}>
                    {tr("Ibahagi sa WhatsApp")}
                  </button>
                </div>
                <button className="watch-button detail-button" onClick={() => openLink(currentItem)}>
                  {tr("Panoorin")} <ExternalLink size={16}/>
                </button>
              </article>)}
          </section>)}

        {route.page === 'notfound' && (<section className="page-section">
            <PageTitle eyebrow="404" title={tr("Walang ganitong pahina")}/>
            <button className="watch-button" onClick={() => go('/')}>{ui.back} <Home size={16}/></button>
          </section>)}
      </div>

      {showBackToTop && (<button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label={tr("Bumalik sa itaas")} title={tr("Bumalik sa itaas")}>
          <ArrowUp size={20}/>
        </button>)}



      {showLogoutConfirm && (
        <div
          className="logout-overlay"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <section
            className="logout-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="logout-modal-icon">↗</div>
            <p className="logout-eyebrow">VIRALTAMBAYAN</p>
            <h2 id="logout-title">{tr("Keluar")}</h2>
            <p className="logout-description">{ui.confirmLogout}</p>
            <div className="logout-actions">
              <button
                className="logout-cancel"
                onClick={() => setShowLogoutConfirm(false)}
              >
                {language === 'id' ? 'Batal' : language === 'en' ? 'Cancel' : 'Kanselahin'}
              </button>
              <button
                className="logout-confirm"
                onClick={() => {
                  localStorage.removeItem('vt-visitor');
                  setShowLogoutConfirm(false);
                  setMenuOpen(false);
                  setVisitor(null);
                }}
              >
                {tr("Keluar")}
              </button>
            </div>
          </section>
        </div>
      )}

      {tutorialStep !== null && (<div style={{
                position: 'fixed', inset: 0, zIndex: 9999,
                background: 'rgba(0,0,0,.82)', display: 'flex',
                alignItems: 'center', justifyContent: 'center', padding: '22px'
            }}>
          <section style={{
                width: '100%', maxWidth: '390px', padding: '26px',
                background: '#181C23', border: '1px solid #526B80',
                borderRadius: '20px', textAlign: 'center',
                boxShadow: '0 20px 70px rgba(0,0,0,.5)'
            }}>
            <div style={{ color: '#7894A8', fontSize: '12px', letterSpacing: '2px' }}>
              {tr("PANDUAN VIRALTAMBAYAN")}
            </div>
            <div style={{ fontSize: '34px', margin: '18px 0' }}>
              {['👋', '🔎', '📂', '📰', '▶️'][tutorialStep]}
            </div>
            <h2 style={{ color: '#E0E3E7', marginBottom: '12px' }}>
              {[
                tr("Maligayang pagdating!"),
                tr("Maghanap ng kuwento"),
                tr("Pumili ng kategorya"),
                tr("Piliin ang nilalaman"),
                tr("Panoorin ang kuwento")
            ][tutorialStep]}
            </h2>
            <p style={{ color: '#929BA6', lineHeight: 1.7, minHeight: '72px' }}>
              {[
                tr("Ito ang ViralTambayan. Dito makikita ang mga trending na kuwento at nilalaman."),
                tr("Gamitin ang search bar para hanapin ang kuwentong gusto mong makita."),
                tr("Pumili ng kategorya para mas madaling makita ang paksang interesado ka."),
                tr("Pindutin ang isang content card para buksan ang detalye nito."),
                tr("Sa detail page, pindutin ang Panoorin upang buksan ang link ng nilalaman.")
            ][tutorialStep]}
            </p>
            <div style={{ color: '#7894A8', fontSize: '12px', margin: '18px 0' }}>
              {tr("HAKBANG")} {tutorialStep + 1} / 5
            </div>
            <div style={{ display: 'flex', gap: '9px' }}>
              <button className="watch-button" style={{ flex: 1, justifyContent: 'center' }} onClick={() => {
                localStorage.setItem(`vt-tutorial-done:${visitor.visitor_id}`, 'yes');
                if (visitor && supabase) {
                    void supabase.rpc('complete_visitor_tutorial', {
                        p_visitor_id: visitor.visitor_id
                    }).then(({ error }) => {
                        if (error)
                            console.error('Gagal menyimpan status tutorial:', error.message);
                    });
                }
                setTutorialStep(null);
            }}>
                {tr("Laktawan")}
              </button>
              {tutorialStep > 0 && (<button className="watch-button" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setTutorialStep(tutorialStep - 1)}>
                  {tr("Balik")}
                </button>)}
              <button className="watch-button" style={{ flex: 1, justifyContent: 'center' }} onClick={() => {
                if (tutorialStep === 4) {
                    localStorage.setItem(`vt-tutorial-done:${visitor.visitor_id}`, 'yes');
                    if (visitor && supabase) {
                        void supabase.rpc('complete_visitor_tutorial', {
                            p_visitor_id: visitor.visitor_id
                        }).then(({ error }) => {
                            if (error)
                                console.error('Gagal menyimpan status tutorial:', error.message);
                        });
                    }
                    setTutorialStep(null);
                }
                else {
                    setTutorialStep(tutorialStep + 1);
                }
            }}>
                {tutorialStep === 4 ? tr("Tapos") : tr("Susunod")}
                <ChevronRight size={16}/>
              </button>
            </div>
          </section>
        </div>)}

      <footer>      <nav className="mobile-bottom-nav" aria-label={tr("Navigasyon sa mobile")}>
        <button className={route.page === 'home' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/')}>
          <Home size={19}/><span>{ui.home}</span>
        </button>
        <button className={route.page === 'search' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/search')}>
          <Search size={19}/><span>{ui.search}</span>
        </button>
        <button className={route.page === 'categories' || route.page === 'category' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/kategori')}>
          <Grid3X3 size={19}/><span>{tr("Kategorya")}</span>
        </button>
        <button className={route.page === 'favorites' ? 'mobile-nav-item active' : 'mobile-nav-item'} onClick={() => go('/favorites')}>
          <Heart size={19}/><span>{tr("Paborito")}</span>
        </button>
      </nav>

        <span className="footer-brand">ViralTambayan<span className="red-dot">.</span></span>
        <span>© {new Date().getFullYear()}  {tr("· Ang iyong online na tambayan.")}</span>
      </footer>
    </main>);
}
