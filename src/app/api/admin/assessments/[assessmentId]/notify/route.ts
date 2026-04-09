import { NextResponse } from 'next/server';

import { prisma } from '@/lib/db';
import { getAdminSession } from '@/lib/admin/server-session';
import {
  ReviewerNotificationDestinationMissingError,
  ReviewerNotificationNotReadyError,
  notifyReviewer,
} from '@/lib/notifications/notify-reviewer';

type RouteContext = {
  params: Promise<{
    assessmentId: string;
  }>;
};

export async function POST(_request: Request, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { assessmentId } = await context.params;
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: {
      candidate: true,
    },
  });

  if (!assessment) {
    return NextResponse.json(
      {
        error: 'Assessment not found',
      },
      { status: 404 },
    );
  }

  if (assessment.sentAt) {
    return NextResponse.json(
      {
        error: 'Assessment notification has already been sent',
      },
      { status: 409 },
    );
  }

  try {
    const notification = await notifyReviewer({
      assessmentId: assessment.id,
      assessmentStatus: assessment.status,
      candidateName: assessment.candidate.name,
      candidateEmail: assessment.candidate.email,
      reviewerName: assessment.internalReviewerName,
      reviewerEmail: assessment.internalReviewerEmail,
      reportUrl: `/reports/${assessment.id}`,
    });

    await prisma.assessment.update({
      where: {
        id: assessment.id,
      },
      data: {
        sentAt: new Date(notification.sentAt),
      },
    });

    return NextResponse.json(
      {
        notification,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof ReviewerNotificationNotReadyError) {
      return NextResponse.json(
        {
          error: 'Assessment result is not ready for notification',
        },
        { status: 409 },
      );
    }

    if (error instanceof ReviewerNotificationDestinationMissingError) {
      return NextResponse.json(
        {
          error: 'Reviewer destination is not configured',
        },
        { status: 400 },
      );
    }

    throw error;
  }
}
