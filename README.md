# stater-kit

Starter kit React 19 + Vite 8 + TypeScript, TanStack Router (file-based routing), Tailwind CSS 4, komponen shadcn/ui berbasis Base UI, serta TanStack Form + Zod. Struktur kode mengikuti Feature-Sliced Design (FSD) v2.1 dengan tiga layer: `app/`, `pages/`, dan `shared/`.

## Daftar isi

- [Menjalankan proyek](#menjalankan-proyek)
- [Struktur FSD dasar](#struktur-fsd-dasar)
- [Routing dan layout](#routing-dan-layout)
- [Tema shadcn dan tweakcn](#tema-shadcn-dan-tweakcn)
- [Menambah komponen shadcn](#menambah-komponen-shadcn)
- [Form: dari Zod sampai submit](#form-dari-zod-sampai-submit)
- [Gate sebelum selesai](#gate-sebelum-selesai)
- [Untuk agen AI](#untuk-agen-ai)
- [Referensi](#referensi)

## Menjalankan proyek

Package manager yang dipakai proyek ini adalah Bun.

```bash
bun install
bun run dev        # http://localhost:3000
```

Perintah lain:

```bash
bun run generate-routes   # regenerasi src/routeTree.gen.ts dari src/routes/
bun run build             # build produksi ke dist/
bun run preview           # menyajikan hasil build
```

Halaman yang tersedia: `/` (login) dan `/signup` (registrasi). Keduanya memakai form dengan kredensial email/password dan dua tombol sosial, Google serta Apple.

## Struktur FSD dasar

```text
src/
  app/                      # Inisialisasi aplikasi: entry, router, layout, styles
    main.tsx                # Entry: RouterProvider + global.css
    router.tsx              # createRouter + deklarasi Register
    layout/
      root-layout.tsx       # Shell utama (navbar + Outlet + devtools)
      navbar.tsx            # Navigasi + tombol toggle tema
      theme-toggle.tsx      # Tombol ikon terang/gelap
      index.ts              # Public API slice/layout
    theme/
      theme-provider.tsx    # State dan penyimpanan tema
      index.ts              # Public API segment
    styles/global.css       # Tailwind 4 + variabel tema shadcn
  pages/                    # Komposisi tingkat halaman
    login/
      ui/login-page.tsx
      index.ts
    signup/
      ui/signup-page.tsx
      index.ts
  shared/                   # Kode tanpa logika bisnis spesifik halaman
    ui/                     # Primitive UI, form wrapper, dan form login/signup
    lib/cn.ts               # Utilitas penggabung className
  routes/                   # Hanya routing berbasis file
    __root.tsx
    index.tsx
    signup.tsx
  routeTree.gen.ts          # Generated oleh TanStack Router, jangan edit manual
```

Aturan yang dipakai:

- Arah import: `app → pages → shared`. Layer hanya mengimpor layer di bawahnya. `shared/` tidak boleh mengimpor `pages/` atau `app/`.
- Tiap slice/public API dibuka lewat `index.ts`, misalnya `@/pages/login` dan `@/app/layout`. Konsumen luar tidak mengimpor file internal langsung.
- Semua nama file di `src/` memakai kebab-case: `root-layout.tsx`, `login-page.tsx`, `signup-page.tsx`.
- File di `src/routes/` adalah _thin wrapper_: hanya mendefinisikan route dan mengarahkan ke komponen halaman atau layout.
- Jangan membuat folder `features/`, `entities/`, atau `widgets/` kosong. Tambahkan layer hanya jika kode memang dipakai bersama oleh beberapa halaman dengan batas yang jelas.

Aturan arsitektur ini diperiksa otomatis dengan `bun run lint:fsd` (Steiger).

## Routing dan layout

### Route dasar

`src/routes/index.tsx` hanya meneruskan halaman login:

```tsx
import { createFileRoute } from '@tanstack/react-router'

import { LoginPage } from '@/pages/login'

export const Route = createFileRoute('/')({ component: LoginPage })
```

Navigasi SPA memakai `Link`, bukan `<a href>` untuk pindah halaman internal:

```tsx
import { Link } from '@tanstack/react-router'

;<Link to="/signup">Sign up</Link>
```

String pada `createFileRoute('/...')` dijaga oleh plugin TanStack Router. Jangan mengeditnya manual; rename atau pindah file route, lalu jalankan `bun run generate-routes`.

### Root layout

`src/routes/__root.tsx` menghubungkan root route ke layout di layer `app`:

```tsx
import { createRootRoute } from '@tanstack/react-router'

import { RootLayout } from '@/app/layout'

export const Route = createRootRoute({
  component: RootLayout,
})
```

`RootLayout` merender `<Outlet />` tempat halaman muncul, plus panel devtools. Taruh provider global dan shell aplikasi di sini.

### Layout untuk sekelompok route

Gunakan _pathless layout route_ agar sekelompok halaman berbagi layout tanpa menambah segmen URL. Awali nama file dengan `_`; titik (`.`) menandakan anak route.

Contoh: layout untuk halaman setelah login di `/dashboard`, tanpa menambah `/authenticated` ke URL.

```text
src/
  app/layout/
    authenticated-layout.tsx     # Komponen layout di layer app
    index.ts                     # export { AuthenticatedLayout } from './authenticated-layout'
  routes/
    _authenticated.tsx           # Layout wrapper, tidak punya path
    _authenticated.dashboard.tsx # Halaman dengan URL /dashboard
  pages/dashboard/
    ui/dashboard-page.tsx
    index.ts
```

```tsx
// src/app/layout/authenticated-layout.tsx
import { Outlet } from '@tanstack/react-router'

export function AuthenticatedLayout() {
  return (
    <div className="flex min-h-svh flex-col gap-6 p-6">
      <header className="text-sm text-muted-foreground">Area anggota</header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  )
}
```

```tsx
// src/routes/_authenticated.tsx
import { createFileRoute } from '@tanstack/react-router'

import { AuthenticatedLayout } from '@/app/layout'

export const Route = createFileRoute('/_authenticated')({
  component: AuthenticatedLayout,
})
```

```tsx
// src/routes/_authenticated.dashboard.tsx
import { createFileRoute } from '@tanstack/react-router'

import { DashboardPage } from '@/pages/dashboard'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
})
```

Setelah membuat file route, jalankan `bun run generate-routes`. Konvensi nama yang sering dipakai:

| Nama file            | Arti                                                         |
| -------------------- | ------------------------------------------------------------ |
| `__root.tsx`         | Root route, wajib                                            |
| `_app.tsx`           | Pathless layout; tidak muncul di URL                         |
| `_app.dashboard.tsx` | Anak dari `_app`, URL `/dashboard`                           |
| `posts.$postId.tsx`  | Segmen dinamis `/posts/$postId`                              |
| `-header.tsx`        | File yang tidak masuk route tree; untuk helper seputar route |
| `(group)/about.tsx`  | Route group; folder tidak muncul di URL                      |

## Tema shadcn dan tweakcn

Komponen memakai _semantic token_, bukan warna mentah. Alurnya: variabel di `:root` dan `.dark` → dipetakan di blok `@theme inline` → dipakai sebagai kelas seperti `bg-primary` dan `text-muted-foreground`. Mengubah satu variabel mengubah semua komponen yang memakainya.

Semua variabel tema ada di `src/app/styles/global.css`. Jangan membuat file CSS baru untuk tema.

### Cara ganti tema dengan tweakcn

1. Buka [tweakcn theme editor](https://tweakcn.com/editor/theme).
2. Pilih preset atau ubah warna, radius, dan tipografi sampai preview sesuai keinginan.
3. Pada panel code, pilih format **OKLCH**, dan **Tailwind v4**.
4. Salin blok `:root` dan `.dark` ke `src/app/styles/global.css`, mengganti nilai yang sudah ada. Jika ekspor juga memuat blok `@theme inline`, gunakan blok itu sebagai pengganti blok `@theme inline` yang lama.
5. Jalankan `bun run build` dan cek halaman di browser, termasuk mode gelap.

Mode gelap memakai kelas `.dark` pada elemen `<html>`. Pastikan blok `.dark` ikut ter-update saat mengganti tema.

Starter kit sudah menyediakan navbar dengan tombol ikon di sisi kanan untuk beralih terang/gelap. Status disimpan di `localStorage` dengan kunci `stater-kit-theme`; jika belum ada pilihan, sistem yang diikuti. Skrip kecil di `index.html` menerapkan kelas sebelum React dimuat agar tidak ada kedipan saat halaman dibuka. Logika ada di `src/app/theme/`, sedangkan navbar dan tombolnya ada di `src/app/layout/`.

### Menambah warna sendiri

```css
/* src/app/styles/global.css */
:root {
  --warning: oklch(0.84 0.16 84);
  --warning-foreground: oklch(0.28 0.07 46);
}

.dark {
  --warning: oklch(0.41 0.11 46);
  --warning-foreground: oklch(0.99 0.02 95);
}

@theme inline {
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
}
```

Lalu pakai `className="bg-warning text-warning-foreground"`.

### Aturan styling yang dipakai proyek

- Pakai varian bawaan lebih dulu: `<Button variant="outline">`, bukan menimpa warna lewat `className`.
- `className` untuk layout (`max-w-md`, `mx-auto`, `flex gap-4`), bukan untuk mengganti warna atau tipografi komponen.
- Jangan memakai warna Tailwind mentah seperti `bg-blue-500` atau `text-emerald-600`; gunakan token atau `Badge`.
- Pakai `gap-*`, bukan `space-x-*` / `space-y-*`. Pakai `size-*`, bukan `w-* h-*` jika ukurannya sama.
- Jangan menulis `dark:` manual untuk warna; token sudah menangani mode terang/gelap.
- Gunakan `cn()` dari `@/shared/lib/cn` untuk className bersyarat.
- Jangan menambah `z-index` manual pada Dialog, Sheet, Popover, dan overlay lain.

## Menambah komponen shadcn

Konfigurasi ada di `components.json`. Alias sudah diarahkan ke FSD: `components`/`ui` → `@/shared/ui`, `utils` → `@/shared/lib/cn`, `hooks` → `@/shared/lib`. Jalankan CLI dengan Bun karena `packageManager` proyek adalah `bun`.

```bash
bunx --bun shadcn@latest info                  # lihat konfigurasi dan komponen terpasang
bunx --bun shadcn@latest search -q "calendar"  # cari komponen di registry
bunx --bun shadcn@latest docs dialog           # dapatkan tautan dokumentasi komponen
bunx --bun shadcn@latest add dialog --dry-run  # lihat file yang akan berubah
bunx --bun shadcn@latest add dialog            # pasang komponen
```

File yang ditambahkan masuk ke `src/shared/ui/`. Impor dari sana:

```tsx
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
```

Setelah menambah komponen, baca file hasilnya dan pastikan komposisinya benar. Untuk komponen dari registry pihak ketiga, periksa imports yang masih menunjuk ke path default seperti `@/components/ui/...` dan sesuaikan dengan alias proyek. Sebelum memperbarui komponen bawaan, lihat dulu perubahannya dengan `--diff`; jangan memakai `--overwrite` tanpa konfirmasi.

## Form: dari Zod sampai submit

Form memakai `@tanstack/react-form` dan `zod`. Alurnya:

1. Buat skema Zod per field.
2. Inisialisasi form dengan `useAppForm({ defaultValues, onSubmit })`.
3. Hubungkan field dengan `form.AppField name="..." validators={{ onChange: skema }}`.
4. Render kontrol lewat `field.<NamaKomponen>`; error tampil otomatis dari `FormBase` memakai `FieldError`.
5. Tombol submit memakai `form.Subscribe` untuk status `canSubmit` dan `isSubmitting`.
6. Handler `<form>` memanggil `event.preventDefault()` lalu `form.handleSubmit()`.
7. `onSubmit` menerima `{ value }` — titik untuk memanggil API atau menyimpan data.

Contoh lengkap:

```tsx
import { z } from 'zod'

import { Button } from '@/shared/ui/button'
import { FieldGroup } from '@/shared/ui/field'
import { useAppForm } from '@/shared/ui/form'

const emailValidator = z
  .string()
  .min(1, 'Email wajib diisi')
  .email('Email tidak valid')

const passwordValidator = z.string().min(8, 'Minimal 8 karakter')

type ExampleValues = {
  email: string
  password: string
}

export function ExampleForm({
  onSubmit,
}: {
  onSubmit?: (values: ExampleValues) => void | Promise<void>
}) {
  const form = useAppForm({
    defaultValues: { email: '', password: '' } satisfies ExampleValues,
    onSubmit: async ({ value }) => {
      await onSubmit?.(value)
    },
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <form.AppField name="email" validators={{ onChange: emailValidator }}>
          {(field) => <field.Input label="Email" type="email" required />}
        </form.AppField>

        <form.AppField
          name="password"
          validators={{ onChange: passwordValidator }}
        >
          {(field) => <field.Input label="Password" type="password" required />}
        </form.AppField>

        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
        >
          {([canSubmit, isSubmitting]) => (
            <Button type="submit" disabled={!canSubmit || isSubmitting}>
              {isSubmitting ? 'Mengirim...' : 'Kirim'}
            </Button>
          )}
        </form.Subscribe>
      </FieldGroup>
    </form>
  )
}
```

Field yang tersedia lewat `form.AppField`:

| Field           | Kebutuhan                                          |
| --------------- | -------------------------------------------------- |
| `Input`         | Teks, email, password (ada toggle tampil/sembunyi) |
| `TextArea`      | Teks multibaris                                    |
| `CheckBox`      | Pilihan boolean                                    |
| `Radio`         | Pilihan satu dari beberapa opsi                    |
| `Select`        | Dropdown dengan pencarian                          |
| `InputGroup`    | Input dengan awalan/akhiran                        |
| `PhoneInput`    | Nomor telepon `{ phoneCode, phoneNumber }`         |
| `Otp`           | Kode OTP 6 digit                                   |
| `DatePicker`    | Pemilih tanggal                                    |
| `DropZone`      | Unggah file, nilai `File \| null`                  |
| `CurrencyInput` | Uang, menyimpan string angka yang sudah disanitasi |

`formatIdrInput`, `formatUsdInput`, `idrCurrencyFormatter`, dan `usdCurrencyFormatter` tersedia untuk format mata uang. Untuk field kustom, pakai `useFieldContext` dan `useFormContext` dari `@/shared/ui/form`.

### Memasang form ke halaman

Form login/signup sudah ada di `shared/ui`. Halaman hanya mengirim callback; logika halaman tetap di page slice:

```tsx
// src/pages/login/ui/login-page.tsx
import { Link } from '@tanstack/react-router'

import { LoginForm } from '@/shared/ui/login-form'

export function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <LoginForm
        onSubmit={async (values) => {
          void values // panggil endpoint login di sini
        }}
        onGoogleSignIn={() => {
          // mulai alur OAuth Google
        }}
        onAppleSignIn={() => {
          // mulai alur OAuth Apple
        }}
        switchLink={
          <>
            Don&apos;t have an account? <Link to="/signup">Sign up</Link>
          </>
        }
      />
    </main>
  )
}
```

Starter kit ini sengaja tanpa backend. Tanpa callback, submit tidak me-reload halaman dan tidak menampilkan notifikasi sukses palsu.

## Gate sebelum selesai

```bash
./node_modules/.bin/tsc --noEmit
bun run lint
bun run lint:fsd
bun run build
```

`bun run check` saat ini masih melaporkan file bawaan yang bukan kode aplikasi; jalankan Prettier hanya pada file yang diubah jika diperlukan.

## Untuk agen AI

`AGENTS.md` berisi instruksi untuk memakai skill lokal sebelum mengubah struktur atau UI:

- `.agents/skills/feature-sliced-design/SKILL.md` — aturan layer, slice, public API, dan batas import.
- `.agents/skills/shadcn/SKILL.md` — aturan komponen, styling, dan CLI shadcn.

Keduanya tidak muncul di `intent list` (Intent hanya mendaftarkan skill dari paket npm), jadi agent yang tidak memuat skill dari `.agents/skills/` otomatis harus membaca kedua file itu langsung.

## Referensi

- [TanStack Router — file naming conventions](https://tanstack.com/router/latest/docs/routing/file-naming-conventions)
- [Feature-Sliced Design](https://fsd.how/)
- [shadcn/ui — theming](https://ui.shadcn.com/docs/theming)
- [tweakcn theme editor](https://tweakcn.com/editor/theme)
- [TanStack Form](https://tanstack.com/form/latest/docs/overview)
- [Zod](https://zod.dev/)
