import { NextResponse } from 'next/server';

export const ok = (data, status = 200) => NextResponse.json(data, { status });
export const fail = (message, status = 400, extra = {}) =>
  NextResponse.json({ error: message, ...extra }, { status });
