import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { createAssessment } from '@/lib/assessment/create-assessment';
import { getAdminSession } from '@/lib/admin/server-session';
import { buildAppUrl } from '@/lib/url';
import { createAssessmentSchema } from '@/lib/validation/assessment';

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const payload = createAssessmentSchema.parse(body);
    const result = await createAssessment(payload);

    return NextResponse.json(
      {
        assessmentId: result.assessment.id,
        assessmentToken: result.assessment.token,
        status: result.assessment.status,
        candidate: {
          id: result.candidate.id,
          name: result.candidate.name,
          email: result.candidate.email,
        },
        candidateAssessmentUrl: buildAppUrl(result.candidateAssessmentUrl),
        internalReportUrl: result.internalReportUrl,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid assessment payload',
          issues: error.issues,
        },
        { status: 400 },
      );
    }

    throw error;
  }
}
