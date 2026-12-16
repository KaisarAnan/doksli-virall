const fs = require('fs');
const ts = require('typescript');

const file = 'apps/admin/src/App.tsx';
let source = fs.readFileSync(file, 'utf8');

const translations = {
  'Password Baru': ['Bagong Password', 'New Password'],
  'Masukkan password baru untuk akun admin.': ['Maglagay ng bagong password para sa admin account.', 'Enter a new password for the admin account.'],
  'Password baru': ['Bagong password', 'New password'],
  'Simpan Password Baru': ['I-save ang Bagong Password', 'Save New Password'],
  'Tutup menu': ['Isara ang menu', 'Close menu'],
  'Admin aktif': ['Aktibong Admin', 'Admin active'],
  'Tutup pesan': ['Isara ang mensahe', 'Close message'],
  'Ringkasan aktivitas website DoksliVirall.': ['Buod ng aktibidad ng website ng DoksliVirall.', 'DoksliVirall website activity overview.'],
  'Tambah Konten': ['Magdagdag ng Nilalaman', 'Add Content'],
  'Total Konten': ['Kabuuang Nilalaman', 'Total Content'],
  'Semua konten tersimpan': ['Lahat ng naka-save na nilalaman', 'All saved content'],
  'Dipublikasikan': ['Nai-publish', 'Published'],
  'Konten tampil di publik': ['Nilalamang nakikita ng publiko', 'Content visible to the public'],
  'Belum dipublikasikan': ['Hindi pa nai-publish', 'Not published yet'],
  'Kategori Aktif': ['Mga Aktibong Kategorya', 'Active Categories'],
  'kategori terdaftar': ['nakarehistrong kategorya', 'registered categories'],
  'Konten Terbaru': ['Pinakabagong Nilalaman', 'Recent Content'],
  'Daftar konten yang terakhir ditambahkan.': ['Listahan ng pinakabagong idinagdag na nilalaman.', 'List of recently added content.'],
  'Lihat semua': ['Tingnan Lahat', 'View All'],
  'Belum ada konten.': ['Wala pang nilalaman.', 'No content yet.'],
  'Total Klik Konten': ['Kabuuang Click sa Nilalaman', 'Total Content Clicks'],
  'Akumulasi jumlah klik pada semua konten.': ['Kabuuang bilang ng mga click sa lahat ng nilalaman.', 'Total clicks across all content.'],
  'Tambah, edit, dan atur publikasi tautan.': ['Magdagdag, mag-edit, at mamahala ng publication ng mga link.', 'Add, edit, and manage link publishing.'],
  'Edit Konten': ['I-edit ang Nilalaman', 'Edit Content'],
  'Tambah Konten Baru': ['Magdagdag ng Bagong Nilalaman', 'Add New Content'],
  'Perbarui informasi konten.': ['I-update ang impormasyon ng nilalaman.', 'Update content information.'],
  'Konten baru akan disimpan sebagai draft.': ['Ise-save ang bagong nilalaman bilang draft.', 'New content will be saved as a draft.'],
  'MODE EDIT': ['MODE NG PAG-EDIT', 'EDIT MODE'],
  'Judul Konten': ['Pamagat ng Nilalaman', 'Content Title'],
  'Masukkan judul konten': ['Ilagay ang pamagat ng nilalaman', 'Enter content title'],
  'URL Tujuan': ['Destination URL', 'Destination URL'],
  'Deskripsi': ['Paglalarawan', 'Description'],
  'Deskripsi konten (opsional)': ['Paglalarawan ng nilalaman (opsyonal)', 'Content description (optional)'],
  'URL Thumbnail': ['Thumbnail URL', 'Thumbnail URL'],
  'Jumlah View Publik': ['Bilang ng Public Views', 'Public View Count'],
  'Contoh: 1000': ['Halimbawa: 1000', 'Example: 1000'],
  'Kategori': ['Kategorya', 'Category'],
  'Tanpa kategori': ['Walang kategorya', 'No category'],
  'Simpan Perubahan': ['I-save ang mga Pagbabago', 'Save Changes'],
  'Simpan sebagai Draft': ['I-save bilang Draft', 'Save as Draft'],
  'Batal Edit': ['Kanselahin ang Pag-edit', 'Cancel Editing'],
  'Daftar Konten': ['Listahan ng Nilalaman', 'Content List'],
  'konten tersimpan.': ['naka-save na nilalaman.', 'saved items.'],
  'Internal: ': ['Internal: ', 'Internal: '],
  'Publik: ': ['Pampubliko: ', 'Public: '],
  'Klik: ': ['Mga Click: ', 'Clicks: '],
  'Edit': ['I-edit', 'Edit'],
  'Jadikan Draft': ['Gawing Draft', 'Make Draft'],
  'Publikasikan': ['I-publish', 'Publish'],
  'Hapus': ['Tanggalin', 'Delete'],
  'Manajemen Kategori': ['Pamamahala ng Kategorya', 'Category Management'],
  'Atur kategori yang tersedia di website publik.': ['Pamahalaan ang mga kategoryang makikita sa pampublikong website.', 'Manage categories available on the public website.'],
  'Edit Kategori': ['I-edit ang Kategorya', 'Edit Category'],
  'Tambah Kategori': ['Magdagdag ng Kategorya', 'Add Category'],
  'Buat kategori untuk mengelompokkan konten.': ['Gumawa ng mga kategorya upang pagsama-samahin ang nilalaman.', 'Create categories to organize content.'],
  'Nama Kategori': ['Pangalan ng Kategorya', 'Category Name'],
  'Contoh: COSPLAY': ['Halimbawa: COSPLAY', 'Example: COSPLAY'],
  'Deskripsi kategori (opsional)': ['Paglalarawan ng kategorya (opsyonal)', 'Category description (optional)'],
  'Daftar Kategori': ['Listahan ng mga Kategorya', 'Category List'],
  'kategori terdaftar.': ['nakarehistrong kategorya.', 'registered categories.'],
  'Aktif': ['Aktibo', 'Active'],
  'Nonaktif': ['Hindi Aktibo', 'Inactive'],
  'Nonaktifkan': ['I-deactivate', 'Deactivate'],
  'Aktifkan': ['I-activate', 'Activate'],
  'Unggah foto dan dapatkan URL publik untuk thumbnail.': ['Mag-upload ng larawan at kumuha ng public URL para sa thumbnail.', 'Upload an image and get a public URL for the thumbnail.'],
  'Upload Gambar': ['Mag-upload ng Larawan', 'Upload Image'],
  'Format JPG, PNG, atau WebP. Maksimal 5 MB.': ['JPG, PNG, o WebP lamang. Hanggang 5 MB.', 'JPG, PNG, or WebP. Maximum 5 MB.'],
  'Pilih Foto dari Galeri': ['Pumili ng Larawan mula sa Gallery', 'Choose Photo from Gallery'],
  'Preview foto yang akan diunggah': ['Preview ng larawang ia-upload', 'Preview of image to upload'],
  'Mengunggah...': ['Nag-a-upload...', 'Uploading...'],
  'Upload dan Buat URL': ['Mag-upload at Gumawa ng URL', 'Upload and Create URL'],
  'URL Foto Publik': ['Public Image URL', 'Public Image URL'],
  'Salin URL': ['Kopyahin ang URL', 'Copy URL'],
  'Petunjuk': ['Mga Tagubilin', 'Instructions'],
  'Setelah URL berhasil dibuat, salin URL tersebut dan tempelkan pada kolom URL Thumbnail saat menambahkan konten.': ['Kapag nagawa na ang URL, kopyahin ito at i-paste sa Thumbnail URL field kapag nagdaragdag ng nilalaman.', 'After the URL is created, copy it and paste it into the Thumbnail URL field when adding content.'],
  'Daftar profil dan aktivitas pengunjung ViralTambayan.': ['Listahan ng mga profile at aktibidad ng mga bisita sa ViralTambayan.', 'List of ViralTambayan visitor profiles and activity.'],
  'Perbarui Data': ['I-refresh ang Data', 'Refresh Data'],
  'Total Pengunjung': ['Kabuuang Bisita', 'Total Visitors'],
  'Profil terdaftar': ['Mga nakarehistrong profile', 'Registered profiles'],
  'Tutorial Selesai': ['Natapos na Tutorial', 'Tutorial Completed'],
  'Pengunjung menyelesaikan panduan': ['Mga bisitang nakatapos ng gabay', 'Visitors who completed the guide'],
  'Nickname / Visitor ID': ['Nickname / Visitor ID', 'Nickname / Visitor ID'],
  'Negara': ['Bansa', 'Country'],
  'Bergabung': ['Sumali', 'Joined'],
  'Terakhir Aktif': ['Huling Aktibo', 'Last Active'],
  'Kunjungan': ['Mga Pagbisita', 'Visits'],
  'Tutorial': ['Tutorial', 'Tutorial'],
  'Tidak diketahui': ['Hindi alam', 'Unknown'],
  'Selesai': ['Tapos na', 'Completed'],
  'Belum selesai': ['Hindi pa tapos', 'Not completed'],
  'Belum ada data pengunjung atau akses database belum tersedia.': ['Wala pang datos ng bisita o hindi pa available ang database access.', 'No visitor data yet or database access is unavailable.'],
  'Atur konten unggulan dan informasi yang tampil di ViralTambayan.': ['Pamahalaan ang featured content at impormasyong ipinapakita sa ViralTambayan.', 'Manage featured content and information displayed on ViralTambayan.'],
  'Pilih konten yang akan ditampilkan sebagai cerita unggulan.': ['Piliin ang nilalamang itatampok bilang featured stories.', 'Choose content to display as featured stories.'],
  'Pilih konten pilihan editor. Pilihan ini terpisah dari Featured Stories.': ['Piliin ang nilalaman ng editor. Hiwalay ito sa Featured Stories.', 'Choose the editor’s selections. This is separate from Featured Stories.'],
  'Atur pengumuman yang tampil di website publik.': ['Pamahalaan ang announcement na makikita sa pampublikong website.', 'Manage the announcement shown on the public website.'],
  'Tampilkan pengumuman': ['Ipakita ang Announcement', 'Show Announcement'],
  'Judul Pengumuman': ['Pamagat ng Announcement', 'Announcement Title'],
  'Masukkan judul pengumuman': ['Ilagay ang pamagat ng announcement', 'Enter announcement title'],
  'Isi Pengumuman': ['Nilalaman ng Announcement', 'Announcement Message'],
  'Masukkan isi pengumuman': ['Ilagay ang nilalaman ng announcement', 'Enter announcement message'],
  'Jenis Pengumuman': ['Uri ng Announcement', 'Announcement Type'],
  'Informasi': ['Impormasyon', 'Information'],
  'Sukses': ['Tagumpay', 'Success'],
  'Peringatan': ['Babala', 'Warning'],
  'Penting': ['Mahalaga', 'Important'],
  'Masukkan satu tag per baris. Tag juga boleh dipisahkan dengan koma.': ['Maglagay ng isang tag sa bawat linya. Maaari ring paghiwalayin ang mga tag gamit ang kuwit.', 'Enter one tag per line. Tags can also be separated by commas.'],
  'Daftar Tag Populer': ['Listahan ng mga Sikat na Tag', 'Popular Tags List'],
  'Simpan Semua Pengaturan': ['I-save ang Lahat ng Setting', 'Save All Settings'],
  'Control Center': ['Sentro ng Kontrol', 'Control Center'],
  'Gagal memuat pengunjung: ': ['Hindi ma-load ang mga bisita: ', 'Failed to load visitors: '],
  'Gagal mengambil view internal: ': ['Hindi makuha ang internal views: ', 'Failed to retrieve internal views: '],
  'Konfigurasi Supabase belum diisi.': ['Hindi pa naka-configure ang Supabase.', 'Supabase configuration is missing.'],
  'Silakan buat password baru.': ['Mangyaring gumawa ng bagong password.', 'Please create a new password.'],
  'Email pemulihan dikirim. Periksa kotak masuk dan folder Spam.': ['Naipadala ang recovery email. Tingnan ang inbox at Spam folder.', 'Recovery email sent. Check your inbox and Spam folder.'],
  'Password berhasil diperbarui. Silakan masuk kembali.': ['Matagumpay na na-update ang password. Mag-sign in muli.', 'Password updated successfully. Please sign in again.'],
  'Pengaturan website berhasil disimpan.': ['Matagumpay na na-save ang website settings.', 'Website settings saved successfully.'],
  'Gagal menyimpan pengaturan: ': ['Hindi ma-save ang settings: ', 'Failed to save settings: '],
  'Konten berhasil diperbarui.': ['Matagumpay na na-update ang nilalaman.', 'Content updated successfully.'],
  'Tautan berhasil disimpan sebagai draft.': ['Na-save ang link bilang draft.', 'Link saved as a draft.'],
  'Konten berhasil dihapus.': ['Matagumpay na natanggal ang nilalaman.', 'Content deleted successfully.'],
  'Status publikasi diperbarui.': ['Na-update ang status ng publication.', 'Publishing status updated.'],
  'Nama kategori wajib diisi.': ['Kinakailangang ilagay ang pangalan ng kategorya.', 'Category name is required.'],
  'Kategori berhasil diperbarui.': ['Matagumpay na na-update ang kategorya.', 'Category updated successfully.'],
  'Kategori berhasil ditambahkan.': ['Matagumpay na naidagdag ang kategorya.', 'Category added successfully.'],
  'Status kategori diperbarui.': ['Na-update ang status ng kategorya.', 'Category status updated.'],
  'Kategori berhasil dihapus.': ['Matagumpay na natanggal ang kategorya.', 'Category deleted successfully.'],
  'Format foto harus JPG, PNG, atau WebP.': ['JPG, PNG, o WebP lamang ang format ng larawan.', 'Image must be JPG, PNG, or WebP.'],
  'Ukuran foto maksimal 5 MB.': ['Hanggang 5 MB lamang ang laki ng larawan.', 'Image size must not exceed 5 MB.'],
  'Foto siap diunggah.': ['Handa nang i-upload ang larawan.', 'Image is ready to upload.'],
  'Sedang memproses foto 1:1...': ['Pinoproseso ang larawan sa 1:1...', 'Processing image in 1:1 format...'],
  'Gagal memproses foto.': ['Hindi ma-proseso ang larawan.', 'Failed to process image.'],
  'Gagal membuat foto.': ['Hindi magawa ang image file.', 'Failed to create image file.'],
  'Foto berhasil diunggah dalam format 1:1 tanpa terpotong.': ['Matagumpay na na-upload ang larawan sa 1:1 format nang hindi napuputol.', 'Image uploaded successfully in 1:1 format without cropping.'],
  'Upload gagal: ': ['Hindi nagtagumpay ang upload: ', 'Upload failed: '],
  'Terjadi kesalahan.': ['May naganap na error.', 'An error occurred.'],
  'URL foto berhasil disalin.': ['Matagumpay na nakopya ang image URL.', 'Image URL copied successfully.'],
  'Gagal menyalin otomatis. Silakan salin URL dari kolom.': ['Hindi makopya nang awtomatiko. Kopyahin ang URL mula sa field.', 'Could not copy automatically. Please copy the URL from the field.'],
  'ADMIN PANEL': ['ADMIN PANEL', 'ADMIN PANEL'],
  'CONTROL CENTER': ['SENTRO NG KONTROL', 'CONTROL CENTER'],
  'CONTENT MANAGEMENT': ['PAMAMAHALA NG NILALAMAN', 'CONTENT MANAGEMENT'],
  'CATEGORY MANAGEMENT': ['PAMAMAHALA NG KATEGORYA', 'CATEGORY MANAGEMENT'],
  'IMAGE HOSTING': ['IMAGE HOSTING', 'IMAGE HOSTING'],
  'COMMUNITY': ['KOMUNIDAD', 'COMMUNITY'],
  'WEBSITE CONFIGURATION': ['CONFIGURATION NG WEBSITE', 'WEBSITE CONFIGURATION'],
  'Featured Stories': ['Mga Itinatampok na Kuwento', 'Featured Stories'],
  "Editor's Picks": ['Mga Pinili ng Editor', "Editor's Picks"],
  'Announcement': ['Announcement', 'Announcement'],
  'Popular Tags': ['Mga Sikat na Tag', 'Popular Tags'],
  'Foto to URL': ['Larawan tungo sa URL', 'Image to URL'],
  'Pengaturan Website': ['Mga Setting ng Website', 'Website Settings'],
  'Kelola Konten': ['Pamahalaan ang Nilalaman', 'Manage Content'],
  'Pengunjung': ['Mga Bisita', 'Visitors']
};

function translated(value) {
  const item = translations[value];
  if (!item) return value;
  return language === 'fil' ? item[0] : language === 'en' ? item[1] : value;
}

const language = 'id'; // used only to build the translation lookup below

const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);

function quote(value) {
  return ts.factory.createStringLiteral(value);
}

function visit(node) {
  if (ts.isJsxText(node)) {
    const raw = node.getText(sourceFile);
    const trimmed = raw.trim();
    if (!trimmed || !translations[trimmed]) return node;
    const leading = raw.match(/^\s*/)?.[0] || '';
    const trailing = raw.match(/\s*$/)?.[0] || '';
    const expr = ts.factory.createJsxExpression(
      undefined,
      ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(trimmed)])
    );
    const parts = [];
    if (leading) parts.push(ts.factory.createJsxText(leading));
    parts.push(expr);
    if (trailing) parts.push(ts.factory.createJsxText(trailing));
    return parts;
  }

  if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
    const value = node.initializer.text;
    if (translations[value]) {
      return ts.factory.updateJsxAttribute(
        node,
        node.name,
        ts.factory.createJsxExpression(undefined,
          ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(value)]))
      );
    }
  }

  if (ts.isCallExpression(node)) {
    const name = ts.isIdentifier(node.expression)
      ? node.expression.text
      : ts.isPropertyAccessExpression(node.expression)
        ? node.expression.name.text : '';
    if ((name === 'setMessage' || name === 'confirm') && node.arguments.length) {
      const args = [...node.arguments];
      const first = args[0];
      if (ts.isStringLiteral(first) && translations[first.text]) {
        args[0] = ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(first.text)]);
        return ts.factory.updateCallExpression(node, node.expression, node.typeArguments, args);
      }
    }
  }

  return ts.visitEachChild(node, visit, context);
}

const context = ts.nullTransformationContext;
const transformed = ts.transform(sourceFile, [ctx => root => {
  function walk(node) {
    if (ts.isJsxText(node)) {
      const raw = node.getText(sourceFile);
      const trimmed = raw.trim();
      if (trimmed && translations[trimmed]) {
        const leading = raw.match(/^\s*/)?.[0] || '';
        const trailing = raw.match(/\s*$/)?.[0] || '';
        const expr = ts.factory.createJsxExpression(undefined,
          ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(trimmed)]));
        return [
          ...(leading ? [ts.factory.createJsxText(leading)] : []),
          expr,
          ...(trailing ? [ts.factory.createJsxText(trailing)] : [])
        ];
      }
    }
    if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer) && translations[node.initializer.text]) {
      return ts.factory.updateJsxAttribute(node, node.name,
        ts.factory.createJsxExpression(undefined,
          ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(node.initializer.text)])));
    }
    if (ts.isCallExpression(node)) {
      const name = ts.isIdentifier(node.expression) ? node.expression.text :
        ts.isPropertyAccessExpression(node.expression) ? node.expression.name.text : '';
      if ((name === 'setMessage' || name === 'confirm') && node.arguments.length) {
        const args = [...node.arguments];
        if (ts.isStringLiteral(args[0]) && translations[args[0].text]) {
          args[0] = ts.factory.createCallExpression(ts.factory.createIdentifier('tr'), undefined, [quote(args[0].text)]);
          return ts.factory.updateCallExpression(node, node.expression, node.typeArguments, args);
        }
      }
    }
    return ts.visitEachChild(node, walk, ctx);
  }
  return walk(root);
}]);

const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
let output = printer.printFile(transformed.transformed[0]);
transformed.dispose();

const helper = `
  const translations: Record<string, [string, string]> = ${JSON.stringify(translations)};
  function tr(value: string) {
    const item = translations[value];
    if (!item) return value;
    return language === 'fil' ? item[0] : language === 'en' ? item[1] : value;
  }
`;
output = output.replace(
  "  const [session, setSession] = useState<any>(null);",
  helper + "\\n  const [session, setSession] = useState<any>(null);"
);

output = output.replace(
  '{currentPage.label}',
  "{navLabels[currentPage.id as keyof typeof navLabels]}"
);

fs.copyFileSync(file, file + '.before-language-patch');
fs.writeFileSync(file, output);
console.log('Berhasil: terjemahan Admin ditambahkan. Backup: App.tsx.before-language-patch');
