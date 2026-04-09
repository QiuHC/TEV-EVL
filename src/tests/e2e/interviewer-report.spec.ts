import { expect, test } from '@playwright/test';

import { questionBank } from '../../lib/questions/question-bank';

test('internal candidate list links to a finished interviewer report', async ({
  page,
  request,
}) => {
  const createResponse = await request.post('/api/admin/assessments/create', {
    data: {
      candidateName: `报告候选人 ${Date.now()}`,
      candidateEmail: `report-${Date.now()}@example.com`,
      internalReviewerName: '内部面试官',
      internalReviewerEmail: 'reviewer@example.com',
    },
  });

  expect(createResponse.ok()).toBeTruthy();

  const created = await createResponse.json();
  const token = created.assessmentToken as string;
  const assessmentId = created.assessmentId as string;

  const responses = questionBank.map((question) => {
    const selectedOption = question.options[3];

    return {
      questionId: question.id,
      selectedOptionId: selectedOption.id,
      selectedOptionLabel: selectedOption.label,
      selectedOptionIndex: 4,
      scorePlaceholder: selectedOption.score,
    };
  });

  const submitResponse = await request.post(`/api/assessments/${token}/submit`, {
    data: {
      assessmentToken: token,
      responses,
    },
  });

  expect(submitResponse.ok()).toBeTruthy();

  await page.goto('/admin/candidates');
  await expect(page.getByText('候选人状态与报告入口')).toBeVisible();
  const reportLink = page.locator(`[data-report-link="${assessmentId}"]`);
  await expect(reportLink).toBeVisible();

  await reportLink.click();

  await expect(page).toHaveURL(new RegExp(`/reports/${assessmentId}$`));
  await expect(page.getByText('面试官评审报告')).toBeVisible();
  await expect(page.getByText('综合判断')).toBeVisible();
  await expect(page.locator('[data-report-shell]')).toBeVisible();
  await expect(page.locator('[data-report-dimensions]')).toBeVisible();
  await expect(page.locator('[data-report-follow-ups]')).toBeVisible();
});

test('unfinished assessments show a waiting state instead of a fabricated report', async ({
  page,
  request,
}) => {
  const createResponse = await request.post('/api/admin/assessments/create', {
    data: {
      candidateName: `待完成候选人 ${Date.now()}`,
      candidateEmail: `pending-report-${Date.now()}@example.com`,
      internalReviewerName: '内部面试官',
      internalReviewerEmail: 'reviewer@example.com',
    },
  });

  expect(createResponse.ok()).toBeTruthy();

  const created = await createResponse.json();
  const assessmentId = created.assessmentId as string;

  await page.goto(`/reports/${assessmentId}`);
  await expect(page.getByText('报告尚未生成')).toBeVisible();
  await expect(page.getByText('当前候选人的测评还未完成')).toBeVisible();
  await expect(page.locator('[data-report-shell]')).toHaveCount(0);
});
