# Trò 1 Vòng Quay May Mắn Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Gian 1 trong web là trò Vòng Quay May Mắn thật, đúng luật, poster và hiệu ứng đã duyệt.

**Architecture:** Luật là hàm thuần (`rules.ts`), cảnh 3D là module Three.js thuần (`scene.ts`), React chỉ nối hai bên. Bố cục 3 khổ màn hình, bảng kiểm đếm và khung poster đặt trong `src/stall/` để trò 2 đến 5 dùng lại. Vỏ gian đưa bản đồ nhỏ và lời nhắc cho trò tự đặt chỗ.

**Tech Stack:** Next.js 16, React 19, three 0.180.0, Vitest, Playwright.

**Spec:** `docs/tro-choi/01-vong-quay-may-man.md` (đã duyệt); hình và thời gian hiệu ứng lấy theo `design/tro-01-vong-quay/xem.template.html`.

## Global Constraints

- 6 ô, góc 60°, màu = ô % 3 (0 đỏ, 1 vàng, 2 xanh lá), ô may mắn là ô 1. 10 lượt, tối đa 3 huy chương.
- Mỗi lượt ngẫu nhiên đều 6 ô; kim cách vạch ít nhất 8°.
- Quay 4,6 giây; 1 giây khi máy bật giảm chuyển động.
- Lời Tí Nghé tối đa 90 ký tự, xưng "em". Vùng bấm tối thiểu 44×44 px.
- Không sửa file trong `design/`. Model đưa vào web dưới 1 MB.
- Chơi thử không lưu. `stats` dưới 8.000 byte.

## Review Focus

1. **Bấm đúp nút Quay hoặc chạm nhanh hai lần vào ô màu:** chỉ tính một lượt, một vạch. (Task 1, 4)
2. **Máy không chạy được 3D, hoặc mất cảnh 3D giữa chừng:** có vòng quay phẳng thay thế, vẫn chơi hết được, vì gian 1 khóa các gian sau. (Task 3, 4)
3. **Đủ 3 huy chương rồi trúng nữa:** vẫn đánh dấu vàng, không quá 3, không ăn mừng nhầm. (Task 1)
4. **Đang quay thì xoay điện thoại hoặc ẩn thẻ:** vòng vẫn dừng đúng ô, không kẹt. (Task 3, 4)
5. **Lời nhắc, bản đồ nhỏ che kim, nút Quay hoặc bảng ở điện thoại nhỏ 360×640:** không che. (Task 2, 5)

---

### Task 1: Luật chơi

**Files:** Create `web/src/games/vong-quay/rules.ts`, `rules.test.ts`

**Interfaces — Produces:**
```ts
type Slot = 0|1|2|3|4|5; type Color = 0|1|2
type State = { phase: 'ready'|'spin'|'mark'|'fill'|'done'; turn: number; slot: Slot; medals: Medals; won: boolean /* lượt này vừa được huy chương */; colors: Color[]; tally: [n,n,n]; wrong: number /* số lần chạm sai */; missed: Color|null /* màu vừa chạm sai */; guess: [n,n,n]; checked: null|boolean[] }
type Action = {type:'spin',slot}|{type:'stop'}|{type:'ask'}|{type:'mark',color}|{type:'guess',color,by:1|-1}|{type:'check'}
const start: State; function step(s: State, a: Action): State
const colorOf(slot): Color; pickSlot(random?): Slot; restAngle(from, slot, random?): number; slotAt(angle): Slot
toResult(s): GameResult   // stats: { mau: ('do'|'vang'|'xanh')[], chamSai: number }
```
`stop`: tăng `turn`, cộng huy chương, chưa cho đánh dấu. `ask`: spin → mark (sau màn ăn mừng).

- [ ] Viết bài kiểm tra: đi trọn một lượt; bấm Quay hai lần chỉ tính một; chạm sai không gạch vạch, `wrong` tăng; chạm đúng hai lần chỉ một vạch; trúng 5 lần vẫn 3 huy chương và lần 4 có `won=false`; lượt 10 đánh dấu xong thì `fill`; `guess` trong 0..10; `check` sai giữ `fill` và chỉ đúng màu sai, sửa số thì xóa dấu sai; đúng hết thì `done`; `pickSlot` 60.000 lần mỗi ô 1/6 ± 1%; `slotAt(restAngle(a, slot, r)) === slot` với mọi ô, nhiều góc đầu, r ∈ {0, .5, .9999}, cách vạch ≥ 8°, quay ít nhất 5 vòng theo một chiều.
- [ ] Chạy `npx vitest run --project unit src/games`, thấy hỏng. Viết `rules.ts`, chạy lại, thấy đạt. Commit.

### Task 2: Vỏ gian nhường chỗ cho trò

**Files:** Create `web/src/stall/PlayFrame.tsx`, `PosterFrame.tsx`, `TallyBoard.tsx`, `tally.ts`, `tally.test.ts`, `play.module.css`; Modify `types.ts`, `StallShell.tsx`, `stall.module.css`, `dev/TestGame.tsx`, `registry.ts`, `tutorial/{types,engine,Tutorial}`, `tests/e2e/stall.spec.ts`

**Interfaces — Produces:**
```ts
GameProps += { map: ReactNode; coach: ReactNode | null }
GameModule.Poster: ComponentType<{ actions: ReactNode }>
PlayFrame({ view, info?, board?, action, map, coach })   // 3 khổ như bản duyệt; coach nằm ở đáy khung cảnh
PosterFrame({ no, name, rule, scene, actions })          // h1 là tên trò
TallyBoard({ head, rows: {name,color,deep,ink?}[], tally, mode: 'wait'|'mark'|'fill'|'done', guess, checked, missed, missKey, onMark(i), onGuess(i, by) })
tallyPaths(n): { d: string }[], tallyWidth(n)            // vạch thứ 5 gạch chéo
TutorialStep.wait: 'next' | { event: string; watch?: true }  // watch: chỉ xem, không có tay chỉ, bấm nhầm không rung
<Tutorial hero={false}>                                  // cảnh 3D đã có Tí Nghé
```
`data-tut`: `buoc-ke` cho việc cần làm tiếp, `o-${i}` nút màu, `hang-${i}` hàng.

- [ ] Kiểm tra trước: unit cho `tallyPaths`; e2e: sửa các bài đang dùng gian 1 làm gian thử sang gian 2, thêm bài hướng dẫn `watch` không có tay chỉ.
- [ ] Sửa mã, chạy unit, typecheck, lint, e2e `stall.spec` và `tutorial.spec`. Commit.

### Task 3: Cảnh 3D

**Files:** Modify `web/scripts/build-models.mjs`, `src/three/assets.test.ts`; Create `web/src/games/vong-quay/scene.ts`, `src/three/paper.ts` (pháo giấy 3D), `src/three/actor.ts` (Tí Nghé trong cảnh)

**Interfaces — Produces:**
```ts
type WheelView = { show(v: 'poster'|'play'): void; spinTo(slot: Slot, done: () => void): void; win(): void; cheer(): void; wave(): void; dispose(): void }
createWheelScene(host: HTMLElement, opts: { onLost(): void }): Promise<WheelView>
```
`canvas.dataset.slot` ghi ô kim đang chỉ, tính từ góc xoay thật của mâm.

- [ ] Kiểm tra trước: `wheel.glb` có đủ nút `spin pointer bulb_a bulb_b medal cannon_l cannon_r plane_1 plane_2`, dưới 1 MB. Thấy hỏng, thêm vào build-models, `npm run models`, thấy đạt.
- [ ] Chuyển cảnh từ bản duyệt. Gọi `spinTo` khi đang quay thì bỏ lượt trước. Commit cùng Task 4 khi nhìn thấy được.

### Task 4: Màn chơi, poster, bản phẳng

**Files:** Create `web/src/games/vong-quay/{index,Game,Poster,WheelStage}.tsx`, `FlatWheel.tsx`, `wheel.module.css`, `tests/e2e/vong-quay.spec.ts`; Modify `registry.ts`

`WheelStage({ view: 'poster'|'play', onView(v: WheelView) })` giữ cảnh sống thêm 1 giây sau khi gỡ, để poster → chơi thử → chơi thật dùng chung một cảnh; lỗi hoặc mất cảnh thì đổi sang `FlatWheel`.

- [ ] e2e trước (giảm chuyển động): chơi trọn 10 lượt với kết quả thật, đánh dấu theo ô kim chỉ, có lần chạm sai, điền sai rồi điền đúng, lưu đúng `mau` 10 phần tử và huy chương; `Math.random` cố định trúng cả 10 lần thì 3 huy chương; bấm đúp Quay; chặn WebGL thì vòng phẳng vẫn chơi được; hướng dẫn lần đầu 5 lời đúng thứ tự.
- [ ] Thấy hỏng, viết mã, thấy đạt. Commit.

### Task 5: Nhìn và đo ở các khổ

- [ ] e2e: ở 360×640, 390×780, 812×375, 1366×768 nút, bảng, bản đồ nhỏ nằm trong màn hình, không đè nhau, không tràn ngang; lời nhắc không đè nút hay bảng.
- [ ] Chụp poster, lúc trúng, đánh dấu, điền số, hướng dẫn; so với ảnh bản duyệt; sửa chỗ lệch. Đo số khung hình và bộ nhớ sau nhiều lần vào ra.
- [ ] Cập nhật `docs/chay-thu-tren-may.md`, `docs/quyet-dinh-ky-thuat.md`. Commit.

### Kết

- [ ] `npm test`, `npm run typecheck`, `npm run lint`, `npm run test:db`, `npm run build`, `npm run e2e`; người soát mới đọc cả nhánh; `npm run tai-khoan-thu`.
