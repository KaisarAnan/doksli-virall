import { useEffect, useState } from 'react';
import { LogOut, Plus, LayoutDashboard, Tags, Trash2, Pencil, X, Upload, Copy, Image, Menu, FileText, Home, ExternalLink, CheckCircle2, Clock3, Eye, Settings, Users } from 'lucide-react';
import { supabase } from './supabase';
type Category = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    is_active: boolean;
};
type VisitorRow = {
    visitor_id: string;
    nickname: string;
    created_at: string;
    last_seen_at: string;
    visit_count: number;
    tutorial_completed: boolean;
    country_code: string | null;
};
function countryFlag(code?: string | null) {
    if (!code || !/^[A-Z]{2}$/i.test(code))
        return "🌐";
    return String.fromCodePoint(...code.toUpperCase().split("").map(char => 127397 + char.charCodeAt(0)));
}
type LinkRow = {
    id: string;
    title: string;
    target_url: string;
    description: string | null;
    thumbnail_url: string | null;
    category_id: string | null;
    is_published: boolean;
    click_count: number;
    public_view_count: number;
    internal_view_count: number;
};
const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'konten', label: 'Kelola Konten', icon: FileText },
    { id: 'kategori', label: 'Kategori', icon: Tags },
    { id: 'foto-url', label: 'Foto to URL', icon: Image },
    { id: 'pengaturan', label: 'Pengaturan Website', icon: Settings },
    { id: 'pengunjung', label: 'Pengunjung', icon: Users }
];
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
"Mag-logout": ["Mag-logout","Keluar","Log out"],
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
  "Slide ": ["Slide ","Slide ","Slide "],};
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
        fil: ['Admin Login', 'Mag-sign in gamit ang administrator account.', 'Email address', 'Password', 'Mag-sign in', 'Nakalimutan ang password?', 'Wika'],
        id: ['Login Admin', 'Masuk menggunakan akun administrator.', 'Alamat email', 'Kata sandi', 'Masuk', 'Lupa kata sandi?', 'Bahasa'],
        en: ['Admin Login', 'Sign in using your administrator account.', 'Email address', 'Password', 'Sign in', 'Forgot password?', 'Language']
    }[language];
    const navLabels = {
        fil: { dashboard: tr("Dashboard"), konten: 'Pamahalaan ang Nilalaman', kategori: tr("Mga Kategorya"), 'foto-url': 'Larawan to URL', pengaturan: 'Mga Setting ng Website', pengunjung: 'Mga Bisita' },
        id: { dashboard: tr("Dashboard"), konten: tr("Kelola Konten"), kategori: tr("Kategori"), 'foto-url': 'Foto ke URL', pengaturan: tr("Pengaturan Website"), pengunjung: tr("Pengunjung") },
        en: { dashboard: tr("Dashboard"), konten: 'Manage Content', kategori: 'Categories', 'foto-url': 'Image to URL', pengaturan: 'Website Settings', pengunjung: 'Visitors' }
    }[language];
    const adminUi = {
        fil: { menu: tr("PANGUNAHING MENU"), website: tr("Tingnan ang Website"), logout: tr("Mag-logout"), openMenu: tr("Buksan ang menu") },
        id: { menu: 'MENU UTAMA', website: 'Lihat Website', logout: 'Keluar', openMenu: 'Buka menu' },
        en: { menu: 'MAIN MENU', website: 'View Website', logout: 'Log out', openMenu: 'Open menu' }
    }[language];
    const [session, setSession] = useState<any>(null);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [recoveryMode, setRecoveryMode] = useState(false);
    const [page, setPage] = useState(() => window.location.hash.replace('#', '') || 'dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [rows, setRows] = useState<LinkRow[]>([]);
    const [visitors, setVisitors] = useState<VisitorRow[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [message, setMessage] = useState('');
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [description, setDescription] = useState('');
    const [thumbnail, setThumbnail] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [publicViewCount, setPublicViewCount] = useState('0');
    const [editingLink, setEditingLink] = useState<string | null>(null);
    const [categoryName, setCategoryName] = useState('');
    const [categoryDescription, setCategoryDescription] = useState('');
    const [editingCategory, setEditingCategory] = useState<string | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [uploadedImageUrl, setUploadedImageUrl] = useState('');
    const [featuredStories, setFeaturedStories] = useState<string[]>([]);
    const [editorsPicks, setEditorsPicks] = useState<string[]>([]);
    const [announcementEnabled, setAnnouncementEnabled] = useState(false);
    const [announcementTitle, setAnnouncementTitle] = useState('');
    const [announcementMessage, setAnnouncementMessage] = useState('');
    const [announcementType, setAnnouncementType] = useState('info');
    const [popularTagsText, setPopularTagsText] = useState('');
    const [uploading, setUploading] = useState(false);
    function navigate(nextPage: string) {
        setPage(nextPage);
        window.location.hash = nextPage;
        setSidebarOpen(false);
        setMessage('');
    }
    useEffect(() => {
        function handleHashChange() {
            const next = window.location.hash.replace('#', '') || 'dashboard';
            setPage(navItems.some(item => item.id === next) ? next : 'dashboard');
            setSidebarOpen(false);
        }
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);
    async function load() {
        if (!supabase)
            return;
        const [linksResult, categoriesResult, viewsResult, settingsResult] = await Promise.all([
            supabase.from('links')
                .select('id,title,target_url,description,thumbnail_url,category_id,is_published,click_count,public_view_count')
                .order('created_at', { ascending: false }),
            supabase.from('categories')
                .select('id,name,slug,description,is_active')
                .order('created_at', { ascending: true }),
            supabase.from('link_internal_views').select('link_id,view_count'),
            supabase.from('site_settings')
                .select('setting_key,setting_value')
                .eq('is_public', true)
        ]);
        const { data: visitorsData, error: visitorsError } = await supabase
            .from("visitors")
            .select("visitor_id,nickname,created_at,last_seen_at,visit_count,tutorial_completed,country_code")
            .order('created_at', { ascending: false });
        if (visitorsError)
            setMessage(tr("Gagal memuat pengunjung: ") + visitorsError.message);
        else
            setVisitors((visitorsData || []) as VisitorRow[]);
        if (linksResult.error)
            setMessage(linksResult.error.message);
        else {
            const internalViews = new Map((viewsResult.data || []).map(item => [item.link_id, Number(item.view_count || 0)]));
            setRows((linksResult.data || []).map(item => ({
                ...item,
                public_view_count: Number(item.public_view_count || 0),
                internal_view_count: internalViews.get(item.id) || 0
            })) as LinkRow[]);
        }
        if (viewsResult.error)
            setMessage(tr("Gagal mengambil view internal: ") + viewsResult.error.message);
        if (categoriesResult.error)
            setMessage(categoriesResult.error.message);
        else
            setCategories((categoriesResult.data || []) as Category[]);
        if (settingsResult.error) {
            setMessage(tr("Gagal memuat pengaturan: ") + settingsResult.error.message);
        }
        else {
            const settings = new Map((settingsResult.data || []).map(item => [
                item.setting_key,
                item.setting_value
            ]));
            const featured = settings.get('featured_stories');
            const editors = settings.get('editors_picks');
            const announcement = settings.get('announcement') as {
                enabled?: boolean;
                title?: string;
                message?: string;
                type?: string;
            } | undefined;
            const tags = settings.get('popular_tags');
            setFeaturedStories(Array.isArray(featured) ? featured : []);
            setEditorsPicks(Array.isArray(editors) ? editors : []);
            setAnnouncementEnabled(Boolean(announcement?.enabled));
            setAnnouncementTitle(announcement?.title || '');
            setAnnouncementMessage(announcement?.message || '');
            setAnnouncementType(announcement?.type || 'info');
            setPopularTagsText(Array.isArray(tags) ? tags.join('\n') : '');
        }
    }
    useEffect(() => {
        if (!supabase) {
            setMessage(tr("Konfigurasi Supabase belum diisi."));
            return;
        }
        supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
        });
        const { data } = supabase.auth.onAuthStateChange((event, s) => {
            setSession(s);
            if (event === 'PASSWORD_RECOVERY') {
                setRecoveryMode(true);
                setMessage(tr("Silakan buat password baru."));
            }
        });
        return () => data.subscription.unsubscribe();
    }, []);
    useEffect(() => {
        if (session && !recoveryMode)
            load();
    }, [session, recoveryMode]);
    async function login(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        setMessage(error?.message || '');
    }
    async function resetPassword(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin
        });
        setMessage(error?.message || tr("Email pemulihan dikirim. Periksa kotak masuk dan folder Spam."));
    }
    async function updatePassword(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const { error } = await supabase.auth.updateUser({
            password: newPassword
        });
        if (error) {
            setMessage(error.message);
            return;
        }
        setRecoveryMode(false);
        setNewPassword('');
        setMessage(tr("Password berhasil diperbarui. Silakan masuk kembali."));
        await supabase.auth.signOut();
    }
    async function saveSiteSettings(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const now = new Date().toISOString();
        const settings = [
            {
                setting_key: 'featured_stories',
                setting_value: featuredStories,
                is_public: true,
                updated_at: now
            },
            {
                setting_key: 'editors_picks',
                setting_value: editorsPicks,
                is_public: true,
                updated_at: now
            },
            {
                setting_key: 'announcement',
                setting_value: {
                    enabled: announcementEnabled,
                    title: announcementTitle.trim(),
                    message: announcementMessage.trim(),
                    type: announcementType
                },
                is_public: true,
                updated_at: now
            },
            {
                setting_key: 'popular_tags',
                setting_value: popularTagsText
                    .split(/[,\\n]/)
                    .map(tag => tag.trim())
                    .filter(Boolean),
                is_public: true,
                updated_at: now
            }
        ];
        const { error } = await supabase
            .from('site_settings')
            .upsert(settings, { onConflict: 'setting_key' });
        setMessage(error
            ? tr("Gagal menyimpan pengaturan: ") + error.message
            : tr("Pengaturan website berhasil disimpan."));
    }
    function clearLinkForm() {
        setTitle('');
        setUrl('');
        setDescription('');
        setThumbnail('');
        setCategoryId('');
        setPublicViewCount('0');
        setEditingLink(null);
    }
    async function saveLink(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const values = {
            title: title.trim(),
            target_url: url.trim(),
            description: description.trim() || null,
            thumbnail_url: thumbnail.trim() || null,
            category_id: categoryId || null,
            public_view_count: Math.max(0, Math.floor(Number(publicViewCount) || 0)),
            updated_at: new Date().toISOString()
        };
        const result = editingLink
            ? await supabase.from('links').update(values).eq('id', editingLink)
            : await supabase.from('links').insert({
                ...values,
                is_published: false
            });
        if (result.error) {
            setMessage(result.error.message);
            return;
        }
        setMessage(editingLink
            ? tr("Konten berhasil diperbarui.") : tr("Tautan berhasil disimpan sebagai draft."));
        clearLinkForm();
        await load();
    }
    function editLink(item: LinkRow) {
        setEditingLink(item.id);
        setTitle(item.title);
        setUrl(item.target_url);
        setDescription(item.description || '');
        setThumbnail(item.thumbnail_url || '');
        setCategoryId(item.category_id || '');
        setPublicViewCount(String(item.public_view_count || 0));
        setMessage(tr('Sedang mengedit: ') + item.title);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    async function deleteLink(item: LinkRow) {
        if (!supabase)
            return;
        if (!window.confirm(tr('Hapus konten "') + item.title + tr('" secara permanen?'))) {
            return;
        }
        const { error } = await supabase.from('links')
            .delete()
            .eq('id', item.id);
        if (error) {
            setMessage(error.message);
            return;
        }
        if (editingLink === item.id)
            clearLinkForm();
        setMessage(tr("Konten berhasil dihapus."));
        await load();
    }
    async function publish(id: string, value: boolean) {
        if (!supabase)
            return;
        const { error } = await supabase.from('links')
            .update({
            is_published: value,
            updated_at: new Date().toISOString()
        })
            .eq('id', id);
        setMessage(error?.message || tr("Status publikasi diperbarui."));
        if (!error)
            await load();
    }
    function makeSlug(value: string) {
        return value.toLowerCase().trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '');
    }
    async function saveCategory(e: React.FormEvent) {
        e.preventDefault();
        if (!supabase)
            return;
        const values = {
            name: categoryName.trim(),
            slug: makeSlug(categoryName),
            description: categoryDescription.trim() || null,
            updated_at: new Date().toISOString()
        };
        if (!values.name) {
            setMessage(tr("Nama kategori wajib diisi."));
            return;
        }
        const result = editingCategory
            ? await supabase.from('categories')
                .update(values).eq('id', editingCategory)
            : await supabase.from('categories')
                .insert({ ...values, is_active: true });
        if (result.error) {
            setMessage(result.error.message);
            return;
        }
        setMessage(editingCategory
            ? tr("Kategori berhasil diperbarui.") : tr("Kategori berhasil ditambahkan."));
        setCategoryName('');
        setCategoryDescription('');
        setEditingCategory(null);
        await load();
    }
    function editCategory(category: Category) {
        setEditingCategory(category.id);
        setCategoryName(category.name);
        setCategoryDescription(category.description || '');
    }
    async function toggleCategory(category: Category) {
        if (!supabase)
            return;
        const { error } = await supabase.from('categories')
            .update({
            is_active: !category.is_active,
            updated_at: new Date().toISOString()
        })
            .eq('id', category.id);
        setMessage(error?.message || tr("Status kategori diperbarui."));
        if (!error)
            await load();
    }
    async function deleteCategory(category: Category) {
        if (!supabase)
            return;
        if (!window.confirm(tr('Hapus kategori "') + category.name + tr('"? Tautan di dalamnya akan menjadi tanpa kategori.')))
            return;
        const { error: linkError } = await supabase.from('links')
            .update({ category_id: null })
            .eq('category_id', category.id);
        if (linkError) {
            setMessage(linkError.message);
            return;
        }
        const { error } = await supabase.from('categories')
            .delete()
            .eq('id', category.id);
        setMessage(error?.message || tr("Kategori berhasil dihapus."));
        if (!error)
            await load();
    }
    function chooseImage(file?: File) {
        if (!file)
            return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
            setMessage(tr("Format foto harus JPG, PNG, atau WebP."));
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setMessage(tr("Ukuran foto maksimal 5 MB."));
            return;
        }
        if (previewUrl)
            URL.revokeObjectURL(previewUrl);
        setImageFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setUploadedImageUrl('');
        setMessage(tr("Foto siap diunggah."));
    }
    async function uploadImage() {
        if (!supabase || !imageFile)
            return;
        setUploading(true);
        setMessage(tr("Sedang memproses foto 1:1..."));
        try {
            const bitmap = await createImageBitmap(imageFile);
            const canvas = document.createElement('canvas');
            canvas.width = 800;
            canvas.height = 800;
            const ctx = canvas.getContext('2d');
            if (!ctx)
                throw new Error(tr("Gagal memproses foto."));
            ctx.fillStyle = '#181C23';
            ctx.fillRect(0, 0, 800, 800);
            const coverScale = Math.max(800 / bitmap.width, 800 / bitmap.height) * 1.15;
            const bgWidth = bitmap.width * coverScale;
            const bgHeight = bitmap.height * coverScale;
            ctx.save();
            ctx.filter = 'blur(28px)';
            ctx.drawImage(bitmap, (800 - bgWidth) / 2, (800 - bgHeight) / 2, bgWidth, bgHeight);
            ctx.restore();
            const fitScale = Math.min(800 / bitmap.width, 800 / bitmap.height);
            const width = bitmap.width * fitScale;
            const height = bitmap.height * fitScale;
            ctx.drawImage(bitmap, (800 - width) / 2, (800 - height) / 2, width, height);
            bitmap.close();
            const blob = await new Promise((resolve, reject) => {
                canvas.toBlob(result => result ? resolve(result) : reject(new Error(tr("Gagal membuat foto."))), 'image/jpeg', 0.92);
            });
            const processedFile = new File([blob as Blob], 'thumbnail-' + Date.now() + '.jpg', {
                type: 'image/jpeg'
            });
            const path = Date.now() + '-' + Math.random().toString(36).slice(2) + '.jpg';
            const { error } = await supabase.storage
                .from('doksli-images')
                .upload(path, processedFile, {
                cacheControl: '3600',
                upsert: false,
                contentType: 'image/jpeg'
            });
            if (error)
                throw error;
            const { data } = supabase.storage
                .from('doksli-images')
                .getPublicUrl(path);
            if (previewUrl)
                URL.revokeObjectURL(previewUrl);
            setImageFile(processedFile);
            setPreviewUrl(URL.createObjectURL(processedFile));
            setUploadedImageUrl(data.publicUrl);
            setThumbnail(data.publicUrl);
            setMessage(tr("Foto berhasil diunggah dalam format 1:1 tanpa terpotong."));
        }
        catch (error) {
            setMessage(tr("Upload gagal: ") + (error instanceof Error ? error.message : 'Terjadi kesalahan.'));
        }
        setUploading(false);
    }
    async function copyImageUrl() {
        if (!uploadedImageUrl)
            return;
        try {
            await navigator.clipboard.writeText(uploadedImageUrl);
            setMessage(tr("URL foto berhasil disalin."));
        }
        catch {
            setMessage(tr("Gagal menyalin otomatis. Silakan salin URL dari kolom."));
        }
    }
    const publishedCount = rows.filter(row => row.is_published).length;
    const draftCount = rows.length - publishedCount;
    const activeCategoryCount = categories.filter(item => item.is_active).length;
    const totalClicks = rows.reduce((total, row) => total + (row.click_count || 0), 0);
    if (recoveryMode) {
        return (<main className="login">
        <form onSubmit={updatePassword}>
          <p className="eyebrow">DOKSLIVIRALL CMS</p>
          <h1>{tr("Password Baru")}</h1>
          <p>{tr("Masukkan password baru untuk akun admin.")}</p>
          <input type="password" placeholder={tr("Password baru")} value={newPassword} onChange={e => setNewPassword(e.target.value)} minLength={8} required/>
          <button>{tr("Simpan Password Baru")}</button>
          {message && <small>{message}</small>}
        </form>
      </main>);
    }
    if (!session) {
        return (<main className="login">
        <form onSubmit={login}>
          <div className="login-top">
            <p className="eyebrow">DOKSLIVIRALL CMS</p>
            <label className="login-language">{words[6]}
              <select value={language} onChange={e => setLanguage(e.target.value as 'fil' | 'id' | 'en')}>
                <option value="fil">Filipino</option>
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </label>
          </div>
          <h1>{words[0]}</h1>
          <p>{words[1]}</p>
          <input type="email" placeholder={words[2]} value={email} onChange={e => setEmail(e.target.value)} required/>
          <input type="password" placeholder={words[3]} value={password} onChange={e => setPassword(e.target.value)} required/>
          <button>{words[4]}</button>
          <button type="button" className="login-secondary" onClick={resetPassword}>
            {words[5]}
          </button>
          {message && <small>{message}</small>}
        </form>
      </main>);
    }
    const currentPage = navItems.find(item => item.id === page) || navItems[0];
    return (<main className="admin-shell">
      {sidebarOpen && (<button className="sidebar-backdrop" aria-label={tr("Tutup menu")} onClick={() => setSidebarOpen(false)}/>)}

      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">D</div>
          <div>
            <h2>DoksliVirall</h2>
            <small>{tr("ADMIN PANEL")}</small>
          </div>
          <button className="sidebar-close" aria-label={tr("Tutup menu")} onClick={() => setSidebarOpen(false)}>
            <X size={19}/>
          </button>
        </div>

        <p className="nav-caption">{adminUi.menu}</p>
        <nav className="side-nav">
          {navItems.map(item => {
            const Icon = item.icon;
            return (<button key={item.id} className={`nav-button ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
                <Icon size={18}/>
                <span>{navLabels[item.id as keyof typeof navLabels]}</span>
              </button>);
        })}
        </nav>

        <div className="sidebar-bottom">
          <a href="https://doksli-virall-xi.vercel.app" target="_blank" rel="noreferrer">
            <Home size={17}/> {adminUi.website} <ExternalLink size={14}/>
          </a>
          <button className="logout-button" onClick={() => supabase?.auth.signOut()}>
            <LogOut size={17}/> {adminUi.logout}
          </button>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" aria-label={adminUi.openMenu} onClick={() => setSidebarOpen(true)}>
            <Menu size={22}/>
          </button>
          <div>
            <span className="topbar-label">DOKSLIVIRALL / ADMIN</span>
            <h2>{currentPage.label}</h2>
          </div>
          <div className="admin-status">
            <span className="status-dot"/> {tr("Admin aktif")}
          </div>
        </header>

        <section className="content">
          {message && (<div className="msg">
              <span>{message}</span>
              <button aria-label={tr("Tutup pesan")} onClick={() => setMessage('')}>
                <X size={16}/>
              </button>
            </div>)}

          {page === 'dashboard' && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("CONTROL CENTER")}</p>
                  <h1>{tr("Dashboard")}</h1>
                  <p>{tr("Ringkasan aktivitas website DoksliVirall.")}</p>
                </div>
                <button className="primary-button" onClick={() => navigate(tr("konten"))}>
                  <Plus size={17}/> {tr("Tambah Konten")}
                </button>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <span className="stat-icon"><FileText size={19}/></span>
                  <p>{tr("Total Konten")}</p>
                  <strong>{rows.length}</strong>
                  <small>{tr("Semua konten tersimpan")}</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><CheckCircle2 size={19}/></span>
                  <p>{tr("Dipublikasikan")}</p>
                  <strong>{publishedCount}</strong>
                  <small>{tr("Konten tampil di publik")}</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><Clock3 size={19}/></span>
                  <p>{tr("Draft")}</p>
                  <strong>{draftCount}</strong>
                  <small>{tr("Belum dipublikasikan")}</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><Tags size={19}/></span>
                  <p>{tr("Kategori Aktif")}</p>
                  <strong>{activeCategoryCount}</strong>
                  <small>{categories.length} {tr("kategori terdaftar")}</small>
                </article>
              </div>

              <section className="panel dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h2>{tr("Konten Terbaru")}</h2>
                    <p>{tr("Daftar konten yang terakhir ditambahkan.")}</p>
                  </div>
                  <button className="text-button" onClick={() => navigate(tr("konten"))}>
                    {tr("Lihat semua")}
                  </button>
                </div>
                <div className="recent-list">
                  {rows.slice(0, 5).map(row => (<article key={row.id}>
                      <div className="recent-icon"><FileText size={17}/></div>
                      <div className="recent-info">
                        <b>{row.title}</b>
                        <small>{row.is_published ? tr("Dipublikasikan") : tr("Draft")}</small>
                      </div>
                      <span className={`publish-badge ${row.is_published ? 'published' : ''}`}>
                        {row.is_published ? 'Published' : tr("Draft")}
                      </span>
                    </article>))}
                  {rows.length === 0 && <p className="empty-state">{tr("Belum ada konten.")}</p>}
                </div>
              </section>

              <section className="panel clicks-panel">
                <div>
                  <h2>{tr("Total Klik Konten")}</h2>
                  <p>{tr("Akumulasi jumlah klik pada semua konten.")}</p>
                </div>
                <strong>{totalClicks.toLocaleString('id-ID')}</strong>
              </section>
            </>)}

          {page === tr("konten") && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("CONTENT MANAGEMENT")}</p>
                  <h1>{tr("Kelola Konten")}</h1>
                  <p>{tr("Tambah, edit, dan atur publikasi tautan.")}</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveLink}>
                <div className="panel-heading">
                  <div>
                    <h2>{editingLink ? tr("Edit Konten") : tr("Tambah Konten Baru")}</h2>
                    <p>{editingLink ? tr("Perbarui informasi konten.") : tr("Konten baru akan disimpan sebagai draft.")}</p>
                  </div>
                  {editingLink && <span className="editing-label">{tr("MODE EDIT")}</span>}
                </div>

                <label>{tr("Judul Konten")}</label>
                <input placeholder={tr("Masukkan judul konten")} value={title} onChange={e => setTitle(e.target.value)} required/>

                <label>{tr("URL Tujuan")}</label>
                <input type="url" placeholder={tr("https://alamat-tautan.com")} value={url} onChange={e => setUrl(e.target.value)} required/>

                <label>{tr("Deskripsi")}</label>
                <textarea placeholder={tr("Deskripsi konten (opsional)")} value={description} onChange={e => setDescription(e.target.value)}/>

                <label>{tr("URL Thumbnail")}</label>
                <input type="url" placeholder={tr("https://alamat-gambar.com/foto.jpg")} value={thumbnail} onChange={e => setThumbnail(e.target.value)}/>

                <label>{tr("Jumlah View Publik")}</label>
                <input type="number" min="0" step="1" placeholder={tr("Contoh: 1000")} value={publicViewCount} onChange={e => setPublicViewCount(e.target.value)}/>

                <label>{tr("Kategori")}</label>
                <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                  <option value="">{tr("Tanpa kategori")}</option>
                  {categories.filter(c => c.is_active).map(c => (<option key={c.id} value={c.id}>{c.name}</option>))}
                </select>

                <div className="form-actions">
                  <button className="primary-button">
                    {editingLink ? tr("Simpan Perubahan") : tr("Simpan sebagai Draft")}
                  </button>
                  {editingLink && (<button type="button" className="secondary-button" onClick={clearLinkForm}>
                      <X size={16}/> {tr("Batal Edit")}
                    </button>)}
                </div>
              </form>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>{tr("Daftar Konten")}</h2>
                    <p>{rows.length} {tr("konten tersimpan.")}</p>
                  </div>
                </div>
                <div className="content-list">
                  {rows.map(row => {
                const category = categories.find(c => c.id === row.category_id);
                return (<article key={row.id} className="content-item">
                        <div className="content-item-info">
                          <b>{row.title}</b>
                          <small>{category?.name || tr("Tanpa kategori")}</small>
                          <div className="content-view-stats">
                            <span><Eye size={14}/> {tr("Internal:")} {row.internal_view_count.toLocaleString('id-ID')}</span>
                            <span><Eye size={14}/> {tr("Publik:")} {row.public_view_count.toLocaleString('id-ID')}</span>
                            <span>{tr("Klik:")} {row.click_count.toLocaleString('id-ID')}</span>
                          </div>
                          <span className={`publish-badge ${row.is_published ? 'published' : ''}`}>
                            {row.is_published ? tr("Dipublikasikan") : tr("Draft")}
                          </span>
                        </div>
                        <div className="actions">
                          <button onClick={() => editLink(row)}><Pencil size={15}/>  {tr("Edit")}</button>
                          <button onClick={() => publish(row.id, !row.is_published)}>
                            {row.is_published ? tr("Jadikan Draft") : tr("Publikasikan")}
                          </button>
                          <button className="delete" onClick={() => deleteLink(row)}>
                            <Trash2 size={15}/> {tr("Hapus")}
                          </button>
                        </div>
                      </article>);
            })}
                  {rows.length === 0 && <p className="empty-state">{tr("Belum ada konten.")}</p>}
                </div>
              </section>
            </>)}

          {page === 'kategori' && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("CATEGORY MANAGEMENT")}</p>
                  <h1>{tr("Manajemen Kategori")}</h1>
                  <p>{tr("Atur kategori yang tersedia di website publik.")}</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveCategory}>
                <div className="panel-heading">
                  <div>
                    <h2>{editingCategory ? tr("Edit Kategori") : tr("Tambah Kategori")}</h2>
                    <p>{tr("Buat kategori untuk mengelompokkan konten.")}</p>
                  </div>
                </div>
                <label>{tr("Nama Kategori")}</label>
                <input placeholder={tr("Contoh: COSPLAY")} value={categoryName} onChange={e => setCategoryName(e.target.value)} required/>
                <label>{tr("Deskripsi")}</label>
                <textarea placeholder={tr("Deskripsi kategori (opsional)")} value={categoryDescription} onChange={e => setCategoryDescription(e.target.value)}/>
                <div className="form-actions">
                  <button className="primary-button">
                    {editingCategory ? tr("Simpan Perubahan") : tr("Tambah Kategori")}
                  </button>
                  {editingCategory && (<button type="button" className="secondary-button" onClick={() => {
                    setEditingCategory(null);
                    setCategoryName('');
                    setCategoryDescription('');
                }}>
                      <X size={16}/> {tr("Batal Edit")}
                    </button>)}
                </div>
              </form>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h2>{tr("Daftar Kategori")}</h2>
                    <p>{categories.length} {tr("kategori terdaftar.")}</p>
                  </div>
                </div>
                <div className="content-list">
                  {categories.map(category => (<article key={category.id} className="content-item">
                      <div className="content-item-info">
                        <b>{category.name}</b>
                        <small>/{category.slug}</small>
                        <span className={`publish-badge ${category.is_active ? 'published' : ''}`}>
                          {category.is_active ? tr("Aktif") : tr("Nonaktif")}
                        </span>
                      </div>
                      <div className="actions">
                        <button onClick={() => editCategory(category)}>
                          <Pencil size={15}/>  {tr("Edit")}
                        </button>
                        <button onClick={() => toggleCategory(category)}>
                          {category.is_active ? tr("Nonaktifkan") : tr("Aktifkan")}
                        </button>
                        <button className="delete" onClick={() => deleteCategory(category)}>
                          <Trash2 size={15}/> {tr("Hapus")}
                        </button>
                      </div>
                    </article>))}
                  {categories.length === 0 && <p className="empty-state">{tr("Belum ada kategori.")}</p>}
                </div>
              </section>
            </>)}

          {page === 'foto-url' && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("IMAGE HOSTING")}</p>
                  <h1>{tr("Foto to URL")}</h1>
                  <p>{tr("Unggah foto dan dapatkan URL publik untuk thumbnail.")}</p>
                </div>
              </div>

              <section className="panel photo-panel">
                <div className="panel-heading">
                  <div>
                    <h2><Image size={19}/> {tr("Upload Gambar")}</h2>
                    <p>{tr("Format JPG, PNG, atau WebP. Maksimal 5 MB.")}</p>
                  </div>
                </div>

                <label className="file-picker">
                  <Upload size={18}/> {tr("Pilih Foto dari Galeri")}
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => chooseImage(e.target.files?.[0])}/>
                </label>

                {previewUrl && (<div className="photo-preview">
                    <img src={previewUrl} alt={tr("Preview foto yang akan diunggah")}/>
                    <small>{imageFile?.name}</small>
                  </div>)}

                <button className="primary-button upload-button" type="button" onClick={uploadImage} disabled={!imageFile || uploading}>
                  <Upload size={16}/>
                  {uploading ? tr("Mengunggah...") : tr("Upload dan Buat URL")}
                </button>

                {uploadedImageUrl && (<div className="url-result">
                    <label>{tr("URL Foto Publik")}</label>
                    <input readOnly value={uploadedImageUrl}/>
                    <button className="secondary-button" type="button" onClick={copyImageUrl}>
                      <Copy size={15}/> {tr("Salin URL")}
                    </button>
                  </div>)}
              </section>

              <section className="panel tip-panel">
                <h2>{tr("Petunjuk")}</h2>
                <p>{tr("Setelah URL berhasil dibuat, salin URL tersebut dan tempelkan pada kolom URL Thumbnail saat menambahkan konten.")}</p>
              </section>
            </>)}


          {page === 'pengunjung' && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("COMMUNITY")}</p>
                  <h1>{tr("Pengunjung")}</h1>
                  <p>{tr("Daftar profil dan aktivitas pengunjung ViralTambayan.")}</p>
                </div>
                <button className="primary-button" onClick={() => void load()}>
                  <Clock3 size={17}/> {tr("Perbarui Data")}
                </button>
              </div>

              <div className="stats-grid">
                <article className="stat-card">
                  <span className="stat-icon"><Users size={19}/></span>
                  <p>{tr("Total Pengunjung")}</p>
                  <strong>{visitors.length}</strong>
                  <small>{tr("Profil terdaftar")}</small>
                </article>
                <article className="stat-card">
                  <span className="stat-icon"><CheckCircle2 size={19}/></span>
                  <p>{tr("Tutorial Selesai")}</p>
                  <strong>{visitors.filter(v => v.tutorial_completed).length}</strong>
                  <small>{tr("Pengunjung menyelesaikan panduan")}</small>
                </article>
              </div>

              <div className="table-wrap">
                <table className="data-table visitor-table">
                  <thead>
                    <tr>
                      <th>{tr("Nickname / Visitor ID")}</th>
                      <th>{tr("Negara")}</th>
                      <th>{tr("Bergabung")}</th>
                      <th>{tr("Terakhir Aktif")}</th>
                      <th>{tr("Kunjungan")}</th>
                      <th>{tr("Tutorial")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.map(visitor => (<tr key={visitor.visitor_id}>
                        <td>
                          <strong>{visitor.nickname}</strong>
                          <small style={{ display: 'block', opacity: .65, marginTop: 5 }}>
                            {visitor.visitor_id}
                          </small>
                        </td>
                        <td><span className="country-badge">{countryFlag(visitor.country_code)} {visitor.country_code || tr("Tidak diketahui")}</span></td>
                        <td>{visitor.created_at ? new Date(visitor.created_at).toLocaleDateString('id-ID') : '-'}</td>
                        <td>{visitor.last_seen_at ? new Date(visitor.last_seen_at).toLocaleString('id-ID') : '-'}</td>
                        <td>{visitor.visit_count ?? 0}</td>
                        <td>{visitor.tutorial_completed ? tr("Selesai") : tr("Belum selesai")}</td>
                      </tr>))}
                    {!visitors.length && (<tr><td colSpan={6}>{tr("Belum ada data pengunjung atau akses database belum tersedia.")}</td></tr>)}
                  </tbody>
                </table>
              </div>
            </>)}

          {page === 'pengaturan' && (<>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">{tr("WEBSITE CONFIGURATION")}</p>
                  <h1>{tr("Pengaturan Website")}</h1>
                  <p>{tr("Atur konten unggulan dan informasi yang tampil di ViralTambayan.")}</p>
                </div>
              </div>

              <form className="panel form-panel" onSubmit={saveSiteSettings}>
                <div className="panel-heading">
                  <div>
                    <h2>{tr("Featured Stories")}</h2>
                    <p>{tr("Pilih konten yang akan ditampilkan sebagai cerita unggulan.")}</p>
                  </div>
                </div>

                <div className="settings-choice-list">
                  {rows.filter(item => item.is_published).map(item => (<label className="settings-choice" key={'featured-' + item.id}>
                      <input type="checkbox" checked={featuredStories.includes(item.id)} onChange={e => setFeaturedStories(current => e.target.checked
                    ? [...current, item.id]
                    : current.filter(id => id !== item.id))}/>
                      <span>{item.title}</span>
                    </label>))}
                  {rows.filter(item => item.is_published).length === 0 && (<p className="empty-state">{tr("Belum ada konten yang dipublikasikan.")}</p>)}
                </div>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>{tr("Editor's Picks")}</h2>
                    <p>{tr("Pilih konten pilihan editor. Pilihan ini terpisah dari Featured Stories.")}</p>
                  </div>
                </div>

                <div className="settings-choice-list">
                  {rows.filter(item => item.is_published).map(item => (<label className="settings-choice" key={'editor-' + item.id}>
                      <input type="checkbox" checked={editorsPicks.includes(item.id)} onChange={e => setEditorsPicks(current => e.target.checked
                    ? [...current, item.id]
                    : current.filter(id => id !== item.id))}/>
                      <span>{item.title}</span>
                    </label>))}
                </div>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>{tr("Announcement")}</h2>
                    <p>{tr("Atur pengumuman yang tampil di website publik.")}</p>
                  </div>
                </div>

                <label className="settings-choice">
                  <input type="checkbox" checked={announcementEnabled} onChange={e => setAnnouncementEnabled(e.target.checked)}/>
                  <span>{tr("Tampilkan pengumuman")}</span>
                </label>

                <label>{tr("Judul Pengumuman")}</label>
                <input value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} placeholder={tr("Masukkan judul pengumuman")}/>

                <label>{tr("Isi Pengumuman")}</label>
                <textarea value={announcementMessage} onChange={e => setAnnouncementMessage(e.target.value)} placeholder={tr("Masukkan isi pengumuman")}/>

                <label>{tr("Jenis Pengumuman")}</label>
                <select value={announcementType} onChange={e => setAnnouncementType(e.target.value)}>
                  <option value="info">{tr("Informasi")}</option>
                  <option value="success">{tr("Sukses")}</option>
                  <option value="warning">{tr("Peringatan")}</option>
                  <option value="danger">{tr("Penting")}</option>
                </select>

                <div className="settings-divider"></div>

                <div className="panel-heading">
                  <div>
                    <h2>{tr("Popular Tags")}</h2>
                    <p>{tr("Masukkan satu tag per baris. Tag juga boleh dipisahkan dengan koma.")}</p>
                  </div>
                </div>

                <label>{tr("Daftar Tag Populer")}</label>
                <textarea value={popularTagsText} onChange={e => setPopularTagsText(e.target.value)} placeholder={tr("Trending\nViral\nEntertainment")}/>

                <div className="form-actions">
                  <button className="primary-button" type="submit">
                    {tr("Simpan Semua Pengaturan")}
                  </button>
                </div>
              </form>
            </>)}

          <footer className="admin-footer">
            
            {tr("DoksliVirall Admin")} <span>·</span>  {tr("Control Center")}
          </footer>
        </section>
      </section>
    </main>);
}
