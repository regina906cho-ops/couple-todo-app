import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    localStorage.removeItem('coupletodo_todos');
    localStorage.removeItem('coupletodo_notifs');
    localStorage.removeItem('coupletodo_settings');
  });
  await page.reload();
  await page.waitForLoadState('networkidle');
});

// ── 1. 앱 기본 로딩 ──────────────────────────────
test('앱이 정상 로드되고 오늘 뷰가 기본으로 표시된다', async ({ page }) => {
  await expect(page).toHaveTitle('우리 할일');
  await expect(page.locator('.main-header-title')).toContainText('오늘');
  await expect(page.locator('.sidebar-user-name')).toContainText('민정');
  await expect(page.locator('.fab')).toBeVisible();
});

// ── 2. 빠른 추가 ─────────────────────────────────
test('빠른 추가 바에서 할일을 추가할 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('마트 장보기');
  await page.locator('.quick-input').press('Enter');

  await expect(page.locator('.toast')).toContainText('추가됐어요');
  await expect(page.locator('.todo-card').first()).toContainText('마트 장보기');
});

// ── 3. FAB → 상세 모달로 추가 ─────────────────────
test('FAB 클릭 후 모달에서 상세 할일을 추가할 수 있다', async ({ page }) => {
  await page.locator('.fab').click();
  await expect(page.locator('.modal.open .modal-title')).toContainText('할일 추가');

  await page.locator('.modal.open .form-input').first().fill('청소기 돌리기');
  await page.locator('.modal.open select').first().selectOption('집안일');
  await page.locator('.toggle-chip', { hasText: '시우' }).click();
  await page.locator('input[name="urgent"]').check();
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await expect(page.locator('.modal.open')).toBeHidden();
  await expect(page.locator('.todo-card').first()).toContainText('청소기 돌리기');
  await expect(page.locator('.todo-card.urgent')).toBeVisible();
});

// ── 4. 할일 완료 처리 ─────────────────────────────
test('체크 버튼으로 할일을 완료 처리할 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('운동하기');
  await page.locator('.quick-input').press('Enter');
  await expect(page.locator('.todo-card').first()).toBeVisible();

  // 완료 클릭 → 카드가 활성 목록에서 사라짐 (완료 항목은 필터링됨)
  await page.locator('.check-btn').first().click();

  // 토스트로 완료 확인
  await expect(page.locator('.toast')).toContainText('완료');

  // 활성 카드가 0개 (completed 항목은 기본적으로 숨김)
  await expect(page.locator('.section-today .todo-card')).toHaveCount(0);
});

// ── 5. 할일 수정 ──────────────────────────────────
test('할일 카드를 클릭해서 수정 모달을 열 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('원래 제목');
  await page.locator('.quick-input').press('Enter');

  const card = page.locator('.todo-card').first();
  await card.locator('.todo-card-main').click();
  await expect(card.locator('.todo-card-body')).toBeVisible();

  await card.locator('.card-edit-btn').click();
  await expect(page.locator('.modal.open .modal-title')).toContainText('할일 수정');

  await page.locator('.modal.open .form-input').first().fill('바뀐 제목');
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await expect(page.locator('.todo-card').first()).toContainText('바뀐 제목');
});

// ── 6. 할일 삭제 ──────────────────────────────────
test('수정 모달에서 할일을 삭제할 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('삭제할 항목');
  await page.locator('.quick-input').press('Enter');

  const card = page.locator('.todo-card').first();
  await card.locator('.todo-card-main').click();
  await card.locator('.card-edit-btn').click();

  await page.locator('.btn-danger', { hasText: '삭제' }).click();
  await expect(page.locator('.todo-card')).toHaveCount(0);
});

// ── 7. 서브태스크 추가 ────────────────────────────
test('모달에서 세부 항목을 추가할 수 있다', async ({ page }) => {
  await page.locator('.fab').click();
  await page.locator('.modal.open .form-input').first().fill('큰 프로젝트');

  await page.locator('.subtask-input-row input').fill('1단계: 기획');
  await page.locator('.subtask-add-btn').click();
  await page.locator('.subtask-input-row input').fill('2단계: 실행');
  await page.locator('.subtask-add-btn').click();

  await expect(page.locator('.subtask-form-item')).toHaveCount(2);
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await expect(page.locator('.todo-card').first()).toContainText('0/2');
});

// ── 8. 완료 목록 보기 토글 ────────────────────────
test('완료된 할일 보기 토글이 작동한다', async ({ page }) => {
  await page.locator('.quick-input').fill('항목 A');
  await page.locator('.quick-input').press('Enter');
  await page.locator('.quick-input').fill('항목 B');
  await page.locator('.quick-input').press('Enter');

  // 항목 B가 맨 앞(최신순), 완료 처리
  await page.locator('.check-btn').first().click();

  // 활성 카드 1개 남음
  await expect(page.locator('.section-today .todo-card')).toHaveCount(1);

  // 완료 보기 토글 ON
  await page.locator('.show-completed-row input').check();

  // 전체 카드 2개 (활성 1 + 완료 1)
  await expect(page.locator('.todo-card')).toHaveCount(2);
});

// ── 9. 뷰 전환 ────────────────────────────────────
test('사이드바에서 4개 뷰로 전환할 수 있다', async ({ page }) => {
  await page.locator('.nav-btn', { hasText: '목록' }).click();
  await expect(page.locator('.main-header-title')).toContainText('전체 목록');

  await page.locator('.nav-btn', { hasText: '캘린더' }).click();
  await expect(page.locator('.main-header-title')).toContainText('캘린더');
  await expect(page.locator('.cal-grid')).toBeVisible();

  await page.locator('.nav-btn', { hasText: '매트릭스' }).click();
  await expect(page.locator('.main-header-title')).toContainText('매트릭스');
  await expect(page.locator('.matrix-grid')).toBeVisible();

  await page.locator('.nav-btn', { hasText: '오늘' }).click();
  await expect(page.locator('.main-header-title')).toContainText('오늘');
});

// ── 10. 목록 뷰 필터 ──────────────────────────────
test('목록 뷰에서 담당자 필터가 작동한다', async ({ page }) => {
  await page.locator('.fab').click();
  await page.locator('.modal.open .form-input').first().fill('민정 할일');
  await page.locator('.toggle-chip', { hasText: '민정' }).click();
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await page.locator('.fab').click();
  await page.locator('.modal.open .form-input').first().fill('시우 할일');
  await page.locator('.toggle-chip', { hasText: '시우' }).click();
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await page.locator('.nav-btn', { hasText: '목록' }).click();

  await page.locator('.filter-chip', { hasText: '시우' }).click();
  await expect(page.locator('.todo-card')).toHaveCount(1);
  await expect(page.locator('.todo-card').first()).toContainText('시우 할일');

  await page.locator('.filter-chip', { hasText: '전체' }).first().click();
  await expect(page.locator('.todo-card')).toHaveCount(2);
});

// ── 11. 캘린더 날짜 클릭 ──────────────────────────
test('캘린더에서 날짜를 클릭하면 해당 날의 할일이 표시된다', async ({ page }) => {
  await page.locator('.fab').click();
  const today = new Date().toISOString().slice(0, 10);
  await page.locator('.modal.open .form-input').first().fill('오늘 약속');
  await page.locator('input[name="deadline"]').fill(today);
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await page.locator('.nav-btn', { hasText: '캘린더' }).click();
  await expect(page.locator('.cal-grid')).toBeVisible();

  await page.locator('.cal-cell.today').click();

  await expect(page.locator('.cal-day-tasks')).toBeVisible();
  await expect(page.locator('.cal-day-tasks .todo-card')).toContainText('오늘 약속');
});

// ── 12. 매트릭스 분류 ─────────────────────────────
test('긴급+중요 할일이 매트릭스 첫 번째 칸에 표시된다', async ({ page }) => {
  await page.locator('.fab').click();
  await page.locator('.modal.open .form-input').first().fill('긴급중요 할일');
  await page.locator('input[name="urgent"]').check();
  await page.locator('input[name="important"]').check();
  await page.locator('.btn-primary', { hasText: '저장' }).click();

  await page.locator('.nav-btn', { hasText: '매트릭스' }).click();
  await expect(page.locator('.quadrant-UU')).toContainText('긴급중요 할일');
});

// ── 13. 설정 - 테마 변경 ──────────────────────────
test('설정에서 테마를 변경하면 CSS 변수가 바뀐다', async ({ page }) => {
  await page.locator('.settings-btn').click();
  await expect(page.locator('.modal.open .modal-title')).toContainText('설정');

  await page.locator('.theme-swatch').nth(1).click();

  const c1 = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--c1').trim()
  );
  expect(c1).toBe('#FF8A80');

  await page.locator('.modal.open .modal-close').click();
});

// ── 14. 설정 - 사용자 전환 ────────────────────────
test('설정에서 사용자를 시우로 전환할 수 있다', async ({ page }) => {
  await page.locator('.settings-btn').click();
  await page.locator('.user-btn', { hasText: '시우' }).click();
  await expect(page.locator('.sidebar-user-name')).toContainText('시우');
  await page.locator('.modal.open .modal-close').click();

  await page.locator('.quick-input').fill('시우 테스트');
  await page.locator('.quick-input').press('Enter');
  await expect(page.locator('.todo-card').first()).toContainText('👨');
});

// ── 15. localStorage 영속성 ───────────────────────
test('페이지 새로고침 후에도 할일이 유지된다', async ({ page }) => {
  await page.locator('.quick-input').fill('저장 테스트');
  await page.locator('.quick-input').press('Enter');

  await page.reload();
  await page.waitForLoadState('networkidle');

  await expect(page.locator('.todo-card').first()).toContainText('저장 테스트');
});

// ── 16. 알림 패널 ─────────────────────────────────
test('할일 완료 시 알림이 생성되고 패널에서 확인할 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('알림 테스트');
  await page.locator('.quick-input').press('Enter');

  await page.locator('.check-btn').first().click();

  await expect(page.locator('.notif-badge')).toBeVisible();

  await page.locator('.notif-btn').click();
  await expect(page.locator('.notif-panel.open')).toBeVisible();
  // strict mode 방지: first() 사용
  await expect(page.locator('.notif-item').first()).toContainText('완료했어요');

  await page.locator('.notif-panel .modal-close').click();
  await expect(page.locator('.notif-panel')).not.toHaveClass(/open/);
});

// ── 17. 이모지 리액션 ─────────────────────────────
test('완료된 할일에 이모지 리액션을 남길 수 있다', async ({ page }) => {
  await page.locator('.quick-input').fill('리액션 테스트');
  await page.locator('.quick-input').press('Enter');

  await page.locator('.check-btn').first().click();

  // 완료된 카드 보이도록 토글
  await page.locator('.show-completed-row input').check();

  // +반응 버튼 클릭
  const reactBtn = page.locator('.react-btn').first();
  await expect(reactBtn).toBeVisible();
  await reactBtn.click();

  await expect(page.locator('.emoji-grid')).toBeVisible();
  await page.locator('.emoji-btn').first().click();

  await expect(page.locator('.reaction-display')).toBeVisible();
});

// ── 18. 모바일 레이아웃 ───────────────────────────
test('모바일에서 사이드바가 숨겨지고 하단 탭이 표시된다', async ({ page }) => {
  // 모바일 뷰포트로 전환
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.waitForLoadState('networkidle');

  await expect(page.locator('.mobile-bottom-nav')).toBeVisible();
  await expect(page.locator('.sidebar')).toBeHidden();

  await page.locator('.mobile-nav-btn', { hasText: '목록' }).click();
  await expect(page.locator('.main-header-title')).toContainText('전체 목록');
});
