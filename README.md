# stater-kit

Starter kit React 19 + Vite 8 + TypeScript, TanStack Router (file-based routing), Tailwind CSS 4, dan komponen shadcn/base-ui. Struktur kode mengikuti Feature-Sliced Design (FSD) v2.1 dengan tiga layer: `app/`, `pages/`, dan `shared/`.

## Menjalankan proyek

```bash
bun install
bun run dev
```

Build produksi:

```bash
bun run build
```

## Struktur

```text
src/
  app/                  # Inisialisasi aplikasi: entry, router, layout, styles
    main.tsx            # Entry point: RouterProvider + global.css
    router.tsx          # Konfigurasi router
    layout/             # Root layout (shell) + public API
      root-layout.tsx
      index.ts          # Public API slice
    styles/global.css   # Tailwind 4 + tema shadcn
  pages/
    login/              # Halaman login
      ui/login-page.tsx
      index.ts          # Public API slice
    signup/             # Halaman signup
      ui/signup-page.tsx
      index.ts          # Public API slice
  shared/
    ui/                 # UI kit dan wrapper form tanpa logika bisnis
    lib/cn.ts           # Utilitas cn
  routes/
    __root.tsx          # Thin wrapper: createRootRoute + RootLayout
    index.tsx           # Thin wrapper: createFileRoute('/') + LoginPage
    signup.tsx          # Thin wrapper: createFileRoute('/signup') + SignupPage
  routeTree.gen.ts      # Generated oleh TanStack Router, jangan edit manual

Semua nama file di `src/` memakai kebab-case, misalnya `root-layout.tsx` dan `login-page.tsx`.
```

Arah import FSD: `app → pages → shared`. Modul hanya mengimpor layer di bawahnya, dan konsumen luar hanya memakai `index.ts` dari sebuah slice.

## Menambah halaman

1. Buat slice `src/pages/<nama>/ui/` berisi komponen halaman, lalu ekspor lewat `src/pages/<nama>/index.ts`.
2. Buat file route tipis `src/routes/<nama>.tsx` yang memanggil `createFileRoute(...)` dan mengimpor halaman dari `@/pages/<nama>`.
3. Biarkan TanStack Router membuat ulang `src/routeTree.gen.ts`.

Logika spesifik halaman (state, form, pengambilan data) tetap di page slice. Pindahkan ke layer lain hanya jika kode itu benar-benar dipakai 2+ tempat dan batasnya jelas. Jangan membuat folder `features/`, `entities/`, atau `widgets/` yang kosong.

## Styling

Tailwind CSS 4 diimpor di `src/app/styles/global.css` bersama variabel tema shadcn. Untuk melepaskan Tailwind: hapus `tailwindcss()` dari `plugins` di `vite.config.ts`, hapus `tailwindcss` dan `@tailwindcss/vite` dari `package.json`, lalu ganti isi `global.css`.

## Routing

File di `src/routes/` adalah rute berbasis file. Isinya thin wrapper: mendefinisikan route dan mengarahkan ke komponen dari `pages/` atau layout dari `app/`. Root layout ada di `src/app/layout/root-layout.tsx`, sedangkan `src/routes/__root.tsx` hanya menghubungkannya ke `createRootRoute`.

Untuk navigasi SPA, gunakan `Link` dari `@tanstack/react-router`:

```tsx
import { Link } from '@tanstack/react-router'

;<Link to="/about">About</Link>
```

## Form

`src/shared/ui/form/` membungkus TanStack Form dengan pola FSD. Field component yang tersedia: `Input` (toggle password), `TextArea`, `CheckBox`, `Select`, `InputGroup`, `PhoneInput`, `Radio`, `Otp`, `DatePicker`, `DropZone`, dan `CurrencyInput` (plus `formatIdrInput`/`formatUsdInput`). Semua field siap dipakai lewat `form.AppField`.

```tsx
import { z } from 'zod'

import { useAppForm } from '@/shared/ui/form'

const emailSchema = z
  .string()
  .min(1, 'Email wajib diisi')
  .email('Email tidak valid')

export function ExampleForm() {
  const form = useAppForm({
    defaultValues: { email: '' },
    onSubmit: async ({ value }) => {
      // pasang integrasi nyata di sini
    },
  })

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        form.handleSubmit()
      }}
    >
      <form.AppField name="email" validators={{ onChange: emailSchema }}>
        {(field) => <field.Input label="Email" type="email" required />}
      </form.AppField>
      <button type="submit">Kirim</button>
    </form>
  )
}
```

`FormBase` merender label, deskripsi, dan `FieldError` dari meta field. `useFieldContext` dan `useFormContext` tersedia untuk field kustom.

Field lain dipakai dengan pola `form.AppField` yang sama, misalnya `Select`:

```tsx
<form.AppField name="country" validators={{ onChange: required }}>
  {(field) => (
    <field.Select
      label="Negara"
      placeholder="Pilih negara"
      data={[
        { label: 'Indonesia', value: 'id' },
        { label: 'Singapore', value: 'sg' },
      ]}
      required
    />
  )}
</form.AppField>
```

`PhoneInput` memakai nilai `{ phoneCode, phoneNumber }`, `DropZone` memakai `File | null`, dan `CurrencyInput` menyimpan string angka yang sudah disanitasi.

## Lint, format, dan gate

```bash
bun run lint        # ESLint
bun run lint:fsd    # Steiger: aturan arsitektur FSD
bun run check       # Prettier --check
bun run format      # Prettier --write + eslint --fix (menulis ulang seluruh repo)
```

Gate sebelum mengirim perubahan:

```bash
./node_modules/.bin/tsc --noEmit
bun run lint
bun run lint:fsd
bun run build
```

`bun run check` saat ini masih melaporkan file bawaan yang bukan kode aplikasi; jalankan Prettier hanya pada file yang diubah.

## Referensi

- [TanStack Router](https://tanstack.com/router)
- [Feature-Sliced Design](https://fsd.how)
- [Tailwind CSS](https://tailwindcss.com/)
