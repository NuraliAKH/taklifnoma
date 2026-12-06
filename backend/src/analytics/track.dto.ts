import { BadRequestException } from '@nestjs/common';

const VISITOR_SESSION_RE = /^[A-Za-z0-9-]{8,64}$/;

export interface TrackDto {
  visitorId: string;
  sessionId: string;
  path: string;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  screen: string | null;
}

function readOptionalString(
  obj: Record<string, unknown>,
  field: string,
  maxLength: number,
): string | null {
  const value = obj[field];
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new BadRequestException(`${field} must be a string`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  return trimmed.slice(0, maxLength);
}

export function validateTrackDto(body: unknown): TrackDto {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new BadRequestException('Invalid request body');
  }

  const obj = body as Record<string, unknown>;

  if (typeof obj.visitorId !== 'string' || !VISITOR_SESSION_RE.test(obj.visitorId.trim())) {
    throw new BadRequestException('visitorId must match /^[A-Za-z0-9-]{8,64}$/');
  }

  if (typeof obj.sessionId !== 'string' || !VISITOR_SESSION_RE.test(obj.sessionId.trim())) {
    throw new BadRequestException('sessionId must match /^[A-Za-z0-9-]{8,64}$/');
  }

  if (typeof obj.path !== 'string') {
    throw new BadRequestException('path must be a string');
  }
  const trimmedPath = obj.path.trim();
  if (!trimmedPath.startsWith('/')) {
    throw new BadRequestException('path must start with "/"');
  }

  return {
    visitorId: obj.visitorId.trim(),
    sessionId: obj.sessionId.trim(),
    path: trimmedPath.slice(0, 500),
    referrer: readOptionalString(obj, 'referrer', 500),
    utmSource: readOptionalString(obj, 'utmSource', 100),
    utmMedium: readOptionalString(obj, 'utmMedium', 100),
    utmCampaign: readOptionalString(obj, 'utmCampaign', 100),
    screen: readOptionalString(obj, 'screen', 20),
  };
}
