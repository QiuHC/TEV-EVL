import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';

import { startAssessment } from '@/lib/assessment/start-assessment';
import { AssessmentTokenExpiredError } from '@/lib/assessment/get-assessment-by-token';

const tokenParamsSchema = z.object({
  token: z.string().trim().min(1),
});

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  try {
    const resolvedParams = tokenParamsSchema.parse(await params);
    const assessment = await startAssessment(resolvedParams.token);

    return NextResponse.json({
      assessmentId: assessment.id,
      token: assessment.token,
      status: assessment.status,
      startedAt: assessment.startedAt,
    });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: 'Invalid assessment token',
          issues: error.issues,
        },
        { status: 400 },
      );
    }

    if (error instanceof AssessmentTokenExpiredError) {
      return NextResponse.json(
        { error: 'Assessment token has expired' },
        { status: 410 },
      );
    }

    throw error;
  }
}
