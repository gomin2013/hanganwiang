<div align="center">

<img src=".prototype/public/icon-512.png" alt="หางานเวียง" width="128" height="128" />

# หางานเวียง · HaNganWiang

**หางานใกล้บ้าน หาคนใกล้ร้าน ที่เชียงแสน**

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_Auth-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub_Pages-222222?logo=github&logoColor=white)](https://pages.github.com/)

[🌐 gomin2013.github.io/hanganwiang](https://gomin2013.github.io/hanganwiang/) · [ℹ️ เกี่ยวกับเรา](https://gomin2013.github.io/hanganwiang/about) · [🏢 สำหรับนายจ้าง](https://gomin2013.github.io/hanganwiang/employer) · [📘 Facebook](https://www.facebook.com/hanganwiang/) · [💼 LinkedIn](https://www.linkedin.com/in/hanganwiang/)

</div>

## 📖 เกี่ยวกับ

กระดานประกาศงานท้องถิ่น เริ่มที่ อ.เชียงแสน จ.เชียงราย นายจ้างสมัครสมาชิกแล้วลงประกาศเอง คนหางานดูงานได้ไม่ต้อง login
และสมัครงานด้วยเรซูเม่ที่ทีมงานช่วยตรวจ ทีมงานตรวจประกาศและแปลเป็นภาษาลาว พม่า และอังกฤษให้ ช่วงทดลองใช้ฟรีทั้งหมด

🌏 หน้าเว็บ 4 ภาษา: 🇹🇭 ไทย · 🇱🇦 ລາວ · 🇲🇲 မြန်မာ · 🇬🇧 English

> [!NOTE]
> เป็นพื้นที่ประกาศ ไม่ได้จัดหางาน: ไม่คัดคน คนหางานส่งเรซูเม่ถึงนายจ้างเอง และไม่เก็บเงินคนหางานทุกกรณี

## ✨ ฟีเจอร์หลัก

| | ฟีเจอร์ | ทำอะไร |
|---|---|---|
| 🗺️ | **ค้นหางาน** | รายการ + แผนที่ กรองประเภทงาน รับแรงงานต่างด้าว (MOU / บัตรชมพู) ไม่ต้อง login |
| 📄 | **สมัครด้วยเรซูเม่** | ทำเรซูเม่ครั้งเดียว ทีมงานตรวจ แล้วกดสมัคร นายจ้างเห็นเรซูเม่และเบอร์โทร มีแจ้งเตือนเมื่อนายจ้างสนใจ |
| 🔖 | **บันทึกงาน** | login คนหางานแล้วบันทึกได้ เก็บในเครื่อง (localStorage) |
| 📰 | **ข่าวงาน** | สรุปงาน ข่าวภาครัฐ ความรู้ เขียนโดยทีมงาน |
| 🏢 | **นายจ้าง** | สมัครสมาชิกแล้วลงประกาศ (กรอกเอง / วางข้อความ / อัปโหลดใบประกาศ รูปหรือ PDF) ดูผู้สมัคร ดูสถานะ ปิดรับ |
| 🔐 | **Login** | Google หรืออีเมล + รหัสผ่าน (สมัครแยก: ชื่อผู้ใช้ / อีเมล / รหัสผ่าน / ยืนยัน) · 1 บัญชี = 1 บทบาท (คนหางาน / นายจ้าง) สลับไม่ได้ |
| 🛡️ | **ทีมงาน** (`/admin`) | ตรวจประกาศ ใส่คำแปลลาว / พม่า ทำประกาศจากคำขอ AI อ่านเรื่องที่ติดต่อมา |

## 🧰 Tech stack

| Layer | Tools |
|---|---|
| App (`/`) | React 19, TypeScript 7, Vite 8, react-router 8, Tailwind CSS 4, shadcn/ui, MapLibre (mapcn) |
| Data / Auth | Supabase: Postgres + Row Level Security, Auth (Google OAuth, อีเมล + รหัสผ่าน ยืนยันด้วยลิงก์ทางเมล ผ่าน custom SMTP), Storage (ใบประกาศ) |
| Hosting | GitHub Pages ผ่าน GitHub Actions (`.github/workflows/pages.yml`) |
| Dev tools | mise, fnox (secrets, age), mkcert, oxlint |

---

## 🚀 เริ่มต้น

### 1️⃣ เตรียมเครื่อง

- 🛠️ [mise](https://mise.jdx.dev/) (ติดตั้ง Node ตาม `mise.toml`)
- 🔐 [mkcert](https://github.com/FiloSottile/mkcert) แล้วรัน `mkcert -install` ครั้งแรก

### 2️⃣ Hosts

```bash
# /etc/hosts
127.0.0.1 dev.hanganwiang.com
```

### 3️⃣ Clone และติดตั้ง

```bash
git clone https://github.com/gomin2013/hanganwiang.git
cd hanganwiang
mise install
mise run build   # npm ci ของ .prototype/
mise run cert    # cert สำหรับ https://dev.hanganwiang.com
```

### 4️⃣ ตั้งค่า Supabase

> [!TIP]
> ไม่มี env ก็รันได้ แต่ไม่มีข้อมูล (หน้าเว็บแสดงว่ายังไม่มีประกาศ)

สร้าง project และรัน migration ตาม [`supabase/README.md`](supabase/README.md) แล้วเก็บค่าใน fnox:

```bash
fnox set VITE_SUPABASE_URL
fnox set VITE_SUPABASE_PUBLISHABLE_KEY   # sb_publishable_… เท่านั้น ห้ามใช้ secret key
```

### 5️⃣ รัน

```bash
mise run dev
open https://dev.hanganwiang.com
```

> [!NOTE]
> `mise run dev` (แอป) และ `mise run web` (landing) ใช้พอร์ต 443 ทั้งคู่ รันทีละตัว · ไม่มี cert = Vite ใช้ http://localhost:5173

---

## 🔗 URL

| | หน้า | Local | Production |
|---|---|---|---|
| 🏠 | หางาน (หน้าแรก) | https://dev.hanganwiang.com/ | https://gomin2013.github.io/hanganwiang/ |
| 🔑 | Login ทีมงาน | https://dev.hanganwiang.com/admin/login | https://gomin2013.github.io/hanganwiang/admin/login |
| 🏢 | นายจ้าง (แนะนำ / ประกาศของฉัน) | https://dev.hanganwiang.com/employer | https://gomin2013.github.io/hanganwiang/employer |
| 🛡️ | ทีมงาน | https://dev.hanganwiang.com/admin | https://gomin2013.github.io/hanganwiang/admin |
| 🔏 | Privacy / Terms | https://dev.hanganwiang.com/privacy | https://gomin2013.github.io/hanganwiang/privacy |
| ℹ️ | Landing เดิม (เลิก deploy, `/post/` → `/employer`) | `mise run web` | - |

## 🧑‍💻 คำสั่งที่ใช้บ่อย

<details>
<summary>🛠️ Dev และตรวจคุณภาพ</summary>

```bash
# รายการ task
mise tasks

# type-check + production build ของแอป
mise run check

# lint
cd .prototype && npx oxlint src

# landing: build + เช็คว่าฟอร์มแปลงเป็น row ถูก
mise run web:build
cd web && npm test
```

</details>

<details>
<summary>🗄️ Supabase</summary>

```bash
# migration อยู่ที่ supabase/migrations/ รันใน SQL Editor ตามลำดับชื่อไฟล์

# สร้างบัญชี admin (ครั้งแรก) จาก secret ใน fnox แล้ว login ที่ /admin/login (แยกจาก /login ของผู้ใช้ทั่วไป)
fnox set ADMIN_USERNAME   # อีเมล
fnox set ADMIN_PASSWORD
fnox set DATABASE_URL     # Supabase → Connect → Session pooler (ใส่รหัส DB แล้ว)
mise run admin
```

</details>

<details>
<summary>🚢 Deploy</summary>

Push `main` → GitHub Actions build แอป (`/` และ `/th/` `/lo/` `/my/` `/en/`) แล้ว deploy ขึ้น GitHub Pages · `/post/` redirect ไป `/employer` · `/privacy` และ `/terms` ได้ไฟล์ html ของตัวเอง (ตอบ 200 ให้ Google OAuth เช็คได้)
ต้องตั้ง repo **Variables**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`

Google sign-in: OAuth client (Google Cloud project `hanganwiang`) เก็บใน fnox `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET` แล้วใส่ใน Supabase → Auth → Providers → Google · redirect `https://<project>.supabase.co/auth/v1/callback`

</details>

## 📂 โครงสร้าง

```text
.prototype/   แอปหลัก (คนหางาน / นายจ้าง / ทีมงาน)
web/          landing เดิม (ไม่ deploy แล้ว)
supabase/     migrations + วิธีตั้งค่า
.github/      CI + Pages deploy
```

## Admin MCP (Claude Code บนเครื่องทีมงาน)
`mcp/server.mjs` = MCP server (stdio) ให้ Claude Code ทำงานหน้า /admin แทนการ copy-paste: อ่านคำขอลงประกาศ (ข้อความ / รูปป้าย), สร้างประกาศให้นายจ้าง, แปลลาว/พม่า, ขึ้นเว็บ, ลบงานตัวอย่าง, อ่าน/ปิดเรื่องที่ติดต่อมา (/admin/tickets)
- ลงทะเบียนใน `.mcp.json` แล้ว เปิด Claude Code ใน repo นี้ → อนุญาต server `hanganwiang-admin` ครั้งแรก
- เข้าเป็นบัญชี admin (fnox `ADMIN_USERNAME` / `ADMIN_PASSWORD`) ด้วย publishable key: RLS เหมือนหน้า /admin ไม่มี service key
- อย่ากด "always allow" ให้ `publish_listing` / `delete_sample`: ให้ Claude Code ถามก่อนทุกครั้ง (ข้อความในประกาศมาจากนายจ้าง อาจแฝงคำสั่ง)
- ต้อง `mise run build` (npm ci ใน `mcp/`) ก่อนใช้ครั้งแรก

