import { AssessmentStatus, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seededTimeline = {
  zhangmin: {
    startedAt: null,
    completedAt: null,
  },
  wanglei: {
    startedAt: new Date('2026-04-03T08:00:00.000Z'),
    completedAt: null,
  },
  zhaoxue: {
    startedAt: new Date('2026-04-03T08:30:00.000Z'),
    completedAt: new Date('2026-04-03T09:00:00.000Z'),
  },
} as const;

const seededResultCalculatedAt = new Date('2026-04-03T09:05:00.000Z');
const seededExpiresAt = new Date('2026-04-30T00:00:00.000Z');

async function main() {
  const candidates = [
    {
      name: '张敏',
      email: 'zhangmin@example.com',
      status: AssessmentStatus.NOT_STARTED,
      timeline: seededTimeline.zhangmin,
      internalReviewerName: '李老师',
      internalReviewerEmail: 'reviewer1@example.com',
    },
    {
      name: '王磊',
      email: 'wanglei@example.com',
      status: AssessmentStatus.IN_PROGRESS,
      timeline: seededTimeline.wanglei,
      internalReviewerName: '陈经理',
      internalReviewerEmail: 'reviewer2@example.com',
    },
    {
      name: '赵雪',
      email: 'zhaoxue@example.com',
      status: AssessmentStatus.COMPLETED,
      timeline: seededTimeline.zhaoxue,
      internalReviewerName: '孙总',
      internalReviewerEmail: 'reviewer3@example.com',
    },
  ] as const;

  for (const item of candidates) {
    const candidate = await prisma.candidate.upsert({
      where: { email: item.email },
      update: { name: item.name },
      create: { name: item.name, email: item.email },
    });

    const assessment = await prisma.assessment.upsert({
      where: { token: `${item.email}-seed` },
      update: {
        status: item.status,
        internalReviewerName: item.internalReviewerName,
        internalReviewerEmail: item.internalReviewerEmail,
        startedAt: item.timeline.startedAt,
        completedAt: item.timeline.completedAt,
        expiresAt: seededExpiresAt,
      },
      create: {
        token: `${item.email}-seed`,
        status: item.status,
        candidateId: candidate.id,
        internalReviewerName: item.internalReviewerName,
        internalReviewerEmail: item.internalReviewerEmail,
        startedAt: item.timeline.startedAt,
        completedAt: item.timeline.completedAt,
        expiresAt: seededExpiresAt,
      },
    });

    await prisma.assessmentResponse.deleteMany({
      where: { assessmentId: assessment.id },
    });
    await prisma.assessmentResult.deleteMany({
      where: { assessmentId: assessment.id },
    });

    if (item.status === AssessmentStatus.COMPLETED) {
      await prisma.assessmentResult.upsert({
        where: { assessmentId: assessment.id },
        update: {
          overallScore: 74,
          maturityLevel: 'AI使用者',
          confidence: 0.82,
          summary: '已完成样例答卷，用于结果页和内部回访联调。',
          dimensionBreakdown: {
            interest: 72,
            cognition: 78,
            application: 70,
            creation: 76,
          },
          riskMarkers: ['复核习惯不足'],
          followUpPrompts: ['请举一个最近真实使用 AI 的场景。'],
          calculatedAt: seededResultCalculatedAt,
        },
        create: {
          assessmentId: assessment.id,
          overallScore: 74,
          maturityLevel: 'AI使用者',
          confidence: 0.82,
          summary: '已完成样例答卷，用于结果页和内部回访联调。',
          dimensionBreakdown: {
            interest: 72,
            cognition: 78,
            application: 70,
            creation: 76,
          },
          riskMarkers: ['复核习惯不足'],
          followUpPrompts: ['请举一个最近真实使用 AI 的场景。'],
          calculatedAt: seededResultCalculatedAt,
        },
      });

      await prisma.assessmentResponse.createMany({
        data: [
          {
            assessmentId: assessment.id,
            questionId: 'interest-01',
            selectedOptionId: 'opt-b',
            selectedOptionLabel: '会在工作中主动使用 AI 工具',
            selectedOptionIndex: 1,
            scorePlaceholder: 4,
          },
          {
            assessmentId: assessment.id,
            questionId: 'cognition-01',
            selectedOptionId: 'opt-c',
            selectedOptionLabel: '能区分工具使用和模型能力',
            selectedOptionIndex: 2,
            scorePlaceholder: 3,
          },
        ],
      });
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
