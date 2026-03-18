# Huong dan su dung Hira SDK (Tong hop day du tu docs)

Tai lieu nay tong hop toan bo noi dung chinh tu trang docs Hira SDK:
- https://hira-sdk.vercel.app/
- Cac muc: Getting Started, Core Concepts, Browser Utils, Excel Storage, Script Context, Providers, Examples, CLI, AI Integration, Advanced, Changelog
- Phien ban docs ghi nhan: v1.0.6 (Last updated: 2026-03-10)

---

## 1) Tong quan Hira SDK

Hira SDK la bo cong cu xay dung automation flow theo profile anti-detect (GPM, Hidemium, ...), co:
- Kieu du lieu type-safe thong qua defineFlowConfig()
- Vong doi chay profile co retry/concurrency
- BrowserUtils de thao tac trinh duyet muc cao
- Ho tro read/write Excel trong local dev
- Dong goi flow thanh file .hira de upload len Hira platform

Muc tieu su dung:
- Tao script login/crawl/post/tu dong thao tac web
- Chay nhieu profile song song
- Luu output theo profile, ho tro tiep tuc lan chay sau

---

## 2) Cai dat va khoi tao

### Cai package co ban

```bash
pnpm add @hira-core/sdk
```

Ghi chu tu docs:
- SDK yeu cau puppeteer-core (peer dependency trong runtime Hira)
- Neu dung local dev voi build/deploy thi can them CLI

```bash
pnpm add -D @hira-core/cli typescript
```

### Lenh CLI co ban

```bash
npx hira --help
npx hira build --help
```

---

## 3) Cau truc flow chuan

### Config

Dung defineFlowConfig() de dinh nghia:
- globalInput: input dung chung cho tat ca profile
- profileInput: input rieng theo tung profile
- output: key ket qua cua profile

Field type ho tro:
- text -> string
- number -> number
- boolean -> boolean
- select -> string (co options)
- textarea -> string

SDK enforce compile-time:
- Khong trung key
- Khong trung label
- output index khong trung
- select option label/value khong trung trong 1 field

### Flow class

Flow thong thuong extend AntidetectBaseFlow.

```ts
import {
  AntidetectBaseFlow,
  AntidetectProvider,
  BrowserUtils,
  FlowLogger,
  IScriptContext,
  defineFlowConfig,
} from '@hira-core/sdk'

const config = defineFlowConfig({
  globalInput: [{ key: 'targetUrl', label: 'Target URL', type: 'text', required: true }],
  profileInput: [{ key: 'username', label: 'Username', type: 'text', required: true }],
  output: [{ index: 0, key: 'status', label: 'Status' }],
})

type Config = typeof config

export class MyFlow extends AntidetectBaseFlow<Config> {
  constructor(provider: AntidetectProvider = AntidetectProvider.GPM) {
    super(provider, new FlowLogger('MyFlow'), config)
  }

  async script(context: IScriptContext<Config>): Promise<void> {
    const browser = new BrowserUtils(context)
    await browser.goto(context.globalInput.targetUrl)
    await browser.writeOutput('status', 'OK')
  }
}
```

### Entry point bat buoc

File entry phai export default:

```ts
export { MyFlow as default } from './flow'
```

---

## 4) Flow lifecycle

SDK goi theo thu tu:
1. run() dieu phoi danh sach profile
2. Mo browser profile qua anti-detect adapter
3. Goi script(context) cho tung profile
4. Dong profile/browser
5. Lap cho den het queue

Ban chi can viet script(); SDK lo:
- open/close profile
- retry
- concurrency
- xu ly abort

---

## 5) Script Context (IScriptContext)

Trong script(context), ban co:
- context.browser: Puppeteer Browser
- context.page: Puppeteer Page hien tai
- context.profile: thong tin profile anti-detect
- context.index: index profile (0-based)
- context.globalInput: input dung chung (typed)
- context.profileInput: input theo profile (typed)
- context.output: output cu + moi (real-time)
- context.logger: logger (info/warn/error/debug/success)

IAntidetectProfile co cac field quan trong:
- id, name, provider
- raw_proxy
- browser_type, browser_version
- profile_path, note, created_at

---

## 6) BrowserUtils - API reference day du

Khoi tao:

```ts
const browser = new BrowserUtils(context)
```

Luu y chung:
- Toan bo method ton trong co che abort signal
- Theo changelog v1.0.6, API duoc chuan hoa sang options object cho nhieu method
- writeOutput() la method can than nhat vi key sai se bao loi

### 6.1 Nhom thao tac co ban

1. sleep(ms)
- Muc dich: tam dung
- Signature: Promise<void>

2. waitForElement(selector, timeout?, scope?)
- Muc dich: doi element xuat hien
- Tra ve: ElementHandle | null
- Soft-fail (null neu timeout)

3. click(target, options?)
- target: selector hoac ElementHandle
- options pho bien: waitTimeout/timeout, delay, frame
- Muc dich: scroll vao view roi click
- Trong docs co 2 kieu mo ta:
  - Kieu throw khi khong tim thay
  - Kieu boolean soft-fail trong AI rules
- Khuyen nghi: check ket qua va log defensive

4. type(selector, text, options?)
- options: mode (replace/append/paste), delay, waitTimeout, frame
- Dung de nhap lieu
- Co docs mo ta type se clear field truoc khi nhap

5. getText(selector, options?)
- Tra ve string | null
- Soft-fail (null)

6. exists(selector, timeout?, frame?)
- Tra ve boolean
- Soft-fail (false)

7. goto(url, options?)
- options.waitUntil: load/domcontentloaded/networkidle0/networkidle2
- Dung de dieu huong trang

8. waitForNavigation(options?)
- Doi navigation sau submit/click
- options: timeout, waitUntil

9. screenshot(path?)
- Co the tra base64 neu khong truyen path
- Neu truyen path se ghi file
- Soft-fail theo changelog v1.0.6

### 6.2 Nhom iframe, tab, popup

10. activeIframe(selector, options?)
- Chuyen context vao iframe

11. activeMainFrame()
- Thoat iframe ve main frame

12. activeTab(index)
- Chuyen qua tab theo index

13. waitForNewTab(options?)
- Doi tab moi xuat hien, khong chuyen context

14. activeNewTab(options?)
- Chuyen context sang tab moi

15. waitForPopup(options?)
- Doi popup, khong chuyen context

16. activePopup(options?)
- Chuyen context sang popup

17. activeDefault()
- Ve tab mac dinh luc khoi tao flow
- Thuong dung sau popup/tab

18. closeCurrentTab()
- Dong tab hien tai, thuong ve default tab

19. closeOtherTabs()
- Dong tat ca tab khac, giu tab hien tai

20. closeAllTabs()
- Dong toan bo tab

### 6.3 Nhom ghi du lieu va logging

21. writeOutput(key, value)
- key phai nam trong config.output
- value chap nhan:
  - primitive: string/number/boolean
  - array: toi da 20 phan tu primitive
  - object: toi da 10 key, 1 level
- Side effects:
  - Cap nhat context.output real-time
  - Auto-sync sang Excel neu da setup ExcelStorage

22. writeProfileInput(key, value)
- key phai nam trong config.profileInput
- value: string | number | boolean
- Dung de luu nguoc lai thong tin profile input

23. logConfig(config, label?)
24. logProfileInput()
25. logProfileOutput()
26. logGlobalInput()

Goi y su dung robust:
- Dung exists() truoc click() cho element optional
- Sau thao tac quan trong, ghi writeOutput() de de resume
- Chup screenshot o nhanh fail de debug

---

## 7) Excel Storage (Local dev)

ExcelStorage duoc setup O runner (main.dev.ts), KHONG dat trong class flow.

```ts
const storage = flow.createExcelStorage({
  inputFile: {
    filePath: './profiles.xlsx',
    sheetIndex: 0,
    profileNameColumn: 'A',
    columns: { 'B': 'username', 'C': 'password' },
  },
  outputFile: {
    filePath: './profiles.xlsx',
    sheetIndex: 0,
    profileNameColumn: 'A',
    columns: { 'D': 'status', 'E': 'title' },
  },
}, __dirname)

const profileSettings = await storage.parseProfileSettings()
```

API chinh:
- parseProfileSettings(): doc profile input tu Excel
- writeOutputRow(profileName, key, value): ghi output thu cong
- writeProfileInputRow(profileName, key, value): ghi input thu cong
- readOutputForProfile(profileName): doc output cua profile

Auto-sync:
- Khi goi browser.writeOutput()/writeProfileInput() trong script
- SDK tu dong merge va ghi ra Excel neu storage da attach

---

## 8) Anti-detect providers

Enum:
- AntidetectProvider.GPM
- AntidetectProvider.HIDEMIUM
- AntidetectProvider.GENLOGIN (coming soon)
- AntidetectProvider.ADSPOWER (coming soon)

### GPM
- Mac dinh API: http://127.0.0.1:19995
- Endpoints docs:
  - GET /api/v3/profiles
  - POST /api/v3/profiles/start
  - DELETE /api/v3/profiles/close/{id}
- Override URL qua env: GPM_API_URL

### Hidemium
- Mac dinh API: http://127.0.0.1:2222
- Endpoints docs:
  - GET /api/v2/profile/get-all-profile
  - POST /api/v2/profile/start
  - POST /api/v2/profile/close
- Override URL qua env: HIDEMIUM_API_URL

### GenLogin, AdsPower
- Trang thai: dang phat trien, chua hoan tat adapter trong docs hien tai

---

## 9) Concurrency va Error handling

### Execution config quan trong

```ts
execution: {
  concurrency: 3,
  delayBetweenProfilesMs: 2000,
  maxRetries: 1,
  keepOpenOnError: true,
}
```

Y nghia:
- concurrency: so profile chay song song
- delayBetweenProfilesMs: gian cach khoi dong profile
- maxRetries: so lan thu lai profile loi
- keepOpenOnError: giu cua so mo de debug

Abort/Cancel:
- Neu flow bi huy, SDK phat hien abort signal trong BrowserUtils
- Nhanh cancel khong bi retry

Best practices tu docs:
1. Bat dau concurrency = 1, tang dan
2. Them delay de tranh rate-limit
3. Theo doi RAM (moi profile co the ton 200-500MB)
4. Ghi output som de co the resume
5. Chup screenshot o diem fail

---

## 10) CLI build va deploy

### Build file .hira

```bash
hira build [entry] [options]
```

Options pho bien:
- -o, --output
- -n, --name
- -v, --ver
- -d, --desc
- -a, --author

Qua trinh build:
1. Bundle code
2. Extract defineFlowConfig vao meta
3. Minify/protect/compress/package thanh .hira

Folder convention de auto-detect name/version:
- src/flows/login-flow/v1.0.0/index.ts

Deploy:
1. Build .hira
2. Upload len Hira platform
3. Cau hinh inputs/profiles/concurrency tren UI
4. Start run

---

## 11) Examples trong docs

### Basic Flow (Login + Output)
Hoc duoc:
- set project
- define config
- viet script login
- ghi output
- build/deploy

### Excel Input/Output Flow
Hoc duoc:
- setup profiles.xlsx
- map cot input/output
- runner main.dev.ts
- run local bang ts-node

### Multi-Flow Project
Hoc duoc:
- to chuc nhieu flow + version
- helper dung chung
- build tung flow version doc lap
- switch provider GPM/Hidemium

Versioning tips tu docs:
- New version = folder moi (v1.0.0 -> v1.1.0)
- Khong sua version cu
- Shared code dat trong shared/

---

## 12) AI Integration

Trang AI Integration cung cap file:
- https://hira-sdk.vercel.app/hira-sdk-ai-rules.md

Muc dich:
- Nap context cho AI assistant de sinh flow dung pattern
- Ho tro Cursor, ChatGPT, Claude, Copilot

Noi dung file AI rules gom:
- import chuan
- flow skeleton
- script context
- BrowserUtils reference
- ExcelStorage template
- popup handling pattern
- key rules de tranh generate sai

---

## 13) Changelog quan trong (v1.0.6)

v1.0.6 co cac diem can chu y:
- BrowserUtils API overhaul
- Them method: activeIframe, activeMainFrame, activeNewTab, waitForNewTab, waitForPopup
- Rename:
  - switchToDefault -> activeDefault
  - switchToPopup -> activePopup
  - switchToTabIndex -> activeTab
- screenshot soft-fail
- timeout duoc chuan hoa

Ghi chu migration:
- Code cu dung switchTo* can doi sang active*
- Uu tien options object style theo docs moi
- Kiem tra ky behavior throw/soft-fail khi nang cap ban cu

---

## 14) Mau runner local de bat dau nhanh

```ts
import { AntidetectProvider } from '@hira-core/sdk'
import Flow from './flows/login-flow/v1.0.0'

async function bootstrap() {
  const flow = new Flow(AntidetectProvider.GPM)

  const storage = flow.createExcelStorage({
    inputFile: {
      filePath: './profiles.xlsx',
      profileNameColumn: 'A',
      columns: { 'B': 'username', 'C': 'password' },
    },
    outputFile: {
      filePath: './profiles.xlsx',
      profileNameColumn: 'A',
      columns: { 'D': 'status', 'E': 'title' },
    },
  }, __dirname)

  const profileSettings = await storage.parseProfileSettings()

  const params = flow.createRunParams({
    antidetect: { profileSettings },
    execution: { concurrency: 3, maxRetries: 1, keepOpenOnError: true },
    globalInput: { targetUrl: 'https://example.com' },
    window: { width: 1280, height: 720, scale: 0.6 },
  })

  await flow.run(params)
}

bootstrap().catch(console.error)
```

Run local:

```bash
npx ts-node src/main.dev.ts
```

---

## 15) Checklist truoc khi dua vao production

1. Entry file da export default dung class flow
2. Toan bo output key da khai bao trong config.output
3. Kiem tra retry va keepOpenOnError phu hop moi truong
4. Da them screenshot/log tai cac nhanh fail
5. Da test voi 1 profile truoc khi tang concurrency
6. Da test voi du lieu thieu/sai (invalid credentials, missing selector)
7. Da lock version package @hira-core/sdk theo moi truong chay
8. Da xac nhan adapter provider dang dung (GPM/HIDEMIUM)

---

## 16) Luu y ve su khac nhau giua cac trang docs

Trong docs hien tai co the thay 2 cach mo ta behavior cho mot so BrowserUtils method (throw vs boolean/soft-fail). De an toan khi code:
- Luon check ket qua tra ve cho thao tac quan trong
- Khong phu thuoc duy nhat vao throw
- Ghi output de co trace va kha nang resume
- Theo doi changelog v1.0.6 va uu tien API ten moi active*

---

Tai lieu duoc tong hop lai de ban dung ngay cho viec xay flow login/crawl/post va scale nhieu profile/bot tren Hira SDK.
