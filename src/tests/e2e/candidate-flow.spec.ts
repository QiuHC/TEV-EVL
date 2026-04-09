import { expect, test } from '@playwright/test';

import { questionBank } from '../../lib/questions/question-bank';

test('candidate can complete the 32-question flow and reach the completion page', async ({
  page,
  request,
}) => {
  const createResponse = await request.post('/api/admin/assessments/create', {
    data: {
      candidateName: `E2E 候选人 ${Date.now()}`,
      candidateEmail: `e2e-${Date.now()}@example.com`,
      internalReviewerName: '评审人',
      internalReviewerEmail: 'reviewer@example.com',
    },
  });

  expect(createResponse.ok()).toBeTruthy();

  const created = await createResponse.json();
  const token = created.assessmentToken as string;

  await page.goto(`/assessment/${token}`);

  await expect(page.getByText('欢迎开始你的 AI 能力测评')).toBeVisible();
  await page.getByRole('button', { name: '开始测评' }).click();

  for (let index = 0; index < questionBank.length; index += 1) {
    const question = questionBank[index];
    await expect(page.getByText(question.prompt)).toBeVisible();

    if (index === 1) {
      await expect(page.getByRole('button', { name: '返回上一题' })).toBeVisible();
      await page.getByRole('button', { name: '返回上一题' }).click();
      await expect(page.getByText(questionBank[0].prompt)).toBeVisible();
      await page.getByRole('button', { name: questionBank[0].options[2].label }).click();
      await expect(page.getByText(question.prompt)).toBeVisible();
    }

    await page.getByRole('button', { name: question.options[3].label }).click();

    if (index < questionBank.length - 1) {
      await expect(page.getByText(questionBank[index + 1].prompt)).toBeVisible();
    }
  }

  await expect(page).toHaveURL(new RegExp(`/assessment/${token}/complete$`));
  await expect(page.getByText('你的测评已完成')).toBeVisible();
});
