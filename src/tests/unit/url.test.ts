import { afterEach, describe, expect, it } from 'vitest';

import { buildAppUrl, getAppBaseUrl } from '../../lib/url';

const originalEnv = {
  APP_BASE_URL: process.env.APP_BASE_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
  VERCEL_URL: process.env.VERCEL_URL,
};

function resetEnv() {
  process.env.APP_BASE_URL = originalEnv.APP_BASE_URL;
  process.env.VERCEL_PROJECT_PRODUCTION_URL = originalEnv.VERCEL_PROJECT_PRODUCTION_URL;
  process.env.VERCEL_URL = originalEnv.VERCEL_URL;
}

describe('url helpers', () => {
  afterEach(() => {
    resetEnv();
  });

  it('uses explicit APP_BASE_URL when configured', () => {
    process.env.APP_BASE_URL = 'https://example.com/';
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'production.vercel.app';
    process.env.VERCEL_URL = 'preview.vercel.app';

    expect(getAppBaseUrl()).toBe('https://example.com');
    expect(buildAppUrl('/assessment/token')).toBe('https://example.com/assessment/token');
  });

  it('adds https protocol to Vercel-provided domains', () => {
    delete process.env.APP_BASE_URL;
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'production.vercel.app';
    process.env.VERCEL_URL = 'preview.vercel.app';

    expect(getAppBaseUrl()).toBe('https://production.vercel.app');
  });

  it('falls back to the Vercel deployment URL when no production URL is present', () => {
    delete process.env.APP_BASE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    process.env.VERCEL_URL = 'preview.vercel.app';

    expect(buildAppUrl('admin/login')).toBe('https://preview.vercel.app/admin/login');
  });
});
