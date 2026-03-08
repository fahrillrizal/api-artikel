import { SimpleMessagesProvider } from '@vinejs/vine'

const baseMessages = {
  required: '{{ field }} wajib diisi',
  string: '{{ field }} harus berupa teks',
  boolean: '{{ field }} harus berupa true/false',
  email: 'Format email tidak valid',
  minLength: '{{ field }} minimal {{ min }} karakter',
  maxLength: '{{ field }} maksimal {{ max }} karakter',
  unique: '{{ field }} sudah digunakan',
  exists: '{{ field }} tidak ditemukan',
  regex: '{{ field }} tidak sesuai format yang dibutuhkan',
  file: '{{ field }} harus berupa file yang valid',
  'file.size': 'Ukuran {{ field }} terlalu besar',
  'file.extname': 'Format file {{ field }} tidak didukung',
}

export const authValidationMessages = new SimpleMessagesProvider({
  ...baseMessages,
  'fullname.required': 'Nama lengkap wajib diisi',
  'fullname.minLength': 'Nama lengkap minimal 2 karakter',
  'fullname.maxLength': 'Nama lengkap maksimal 255 karakter',
  'email.required': 'Email wajib diisi',
  'email.unique': 'Email sudah terdaftar',
  'username.required': 'Username wajib diisi',
  'username.minLength': 'Username minimal 3 karakter',
  'username.maxLength': 'Username maksimal 50 karakter',
  'username.unique': 'Username sudah digunakan',
  'password.required': 'Password wajib diisi',
  'password.minLength': 'Password minimal 6 karakter',
  'password.regex': 'Password harus mengandung huruf besar, huruf kecil, dan angka',
  'confirm_password.required': 'Konfirmasi password wajib diisi',
})

export const accountValidationMessages = new SimpleMessagesProvider({
  ...baseMessages,
  'urole_id.required': 'Role wajib diisi',
  'urole_id.exists': 'Role tidak ditemukan',
  'username.required': 'Username wajib diisi',
  'username.unique': 'Username sudah digunakan',
  'email.required': 'Email wajib diisi',
  'email.email': 'Format email tidak valid',
  'email.unique': 'Email sudah terdaftar',
  'password.required': 'Password wajib diisi',
  'avatar.file': 'Avatar harus berupa file gambar',
  'avatar.file.size': 'Ukuran avatar maksimal 2MB',
  'avatar.file.extname': 'Format avatar harus jpg, jpeg, png, atau webp',
})

export const roleValidationMessages = new SimpleMessagesProvider({
  ...baseMessages,
  'code.required': 'Kode role wajib diisi',
  'name.required': 'Nama role wajib diisi',
})

export const articleValidationMessages = new SimpleMessagesProvider({
  ...baseMessages,
  'title.required': 'Judul wajib diisi',
  'title.minLength': 'Judul minimal 5 karakter',
  'title.maxLength': 'Judul maksimal 255 karakter',
  'content.required': 'Konten wajib diisi',
  'content.minLength': 'Konten minimal 10 karakter',
})

export const commentValidationMessages = new SimpleMessagesProvider({
  ...baseMessages,
  'comment.required': 'Komentar wajib diisi',
  'comment.minLength': 'Komentar minimal 1 karakter',
  'comment.maxLength': 'Komentar maksimal 2000 karakter',
})
