import { NextResponse } from 'next/server';

import {
  AssessmentAlreadyCompletedError,
  InvalidAssessmentResponseError,
  submitFinalResponseSet,
} from '@/lib/assessment/save-response-set';
import {
  AssessmentTokenExpiredError,
  AssessmentTokenLookupError,
} from '@/lib/assessment/get-assessment-by-token';
import { saveResponseSetSchema } from '@/lib/validation/assessment';

type RouteContext = {
  params: Promise<{
    token: string;
  }>;
};

export async function POST(request: Request, { params }: RouteContext) {
  const resolvedParams = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid assessment payload' },
      { status: 400 },
    );
  }

  const payload = saveResponseSetSchema.safeParse(body);
  if (!payload.success) {
    return NextResponse.json(
      { error: 'Invalid assessment payload', issues: payload.error.flatten() },
      { status: 400 },
    );
  }

  if (payload.data.assessmentToken.trim() !== resolvedParams.token.trim()) {
    return NextResponse.json(
      { error: 'Assessment token does not match the route token' },
      { status: 400 },
    );
  }

  try {
    const assessment = await submitFinalResponseSet(payload.data);

    return NextResponse.json({
      assessmentId: assessment.id,
      token: assessment.token,
      status: assessment.status,
      completedAt: assessment.completedAt,
      result: assessment.result,
    });
  } catch (error) {
    if (error instanceof AssessmentTokenLookupError) {
      return NextResponse.json(
        { error: 'Invalid assessment token' },
        { status: 404 },
      );
    }

    if (error instanceof AssessmentTokenExpiredError) {
      return NextResponse.json(
        { error: 'Assessment token has expired' },
        { status: 410 },
      );
    }

    if (error instanceof AssessmentAlreadyCompletedError) {
      return NextResponse.json(
        { error: 'Assessment has already been completed' },
        { status: 409 },
      );
    }

    if (error instanceof InvalidAssessmentResponseError) {
      return NextResponse.json(
        { error: 'Invalid assessment response payload' },
        { status: 400 },
      );
    }

    throw error;
  }
}
