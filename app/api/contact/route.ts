import { randomUUID } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

type ContactPayload = {
  name: string;
  email: string;
  company: string;
  message: string;
  service: string;
};

type FallbackChannels = {
  email: string;
  bookingUrl: string | null;
};

type ValidationResult =
  | { ok: true; value: ContactPayload }
  | { ok: false; errors: string[] };

const FALLBACK_EMAIL = process.env.CONTACT_FALLBACK_EMAIL ?? 'hello@axiomforgearchitects.com';
const FALLBACK_BOOKING_URL = process.env.CONTACT_BOOKING_URL ?? null;
const INBOX_EMAIL = process.env.CONTACT_INBOX_EMAIL ?? FALLBACK_EMAIL;

function getFallbackChannels(): FallbackChannels {
  return {
    email: FALLBACK_EMAIL,
    bookingUrl: FALLBACK_BOOKING_URL,
  };
}

function validatePayload(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object') {
    return { ok: false, errors: ['Invalid request payload.'] };
  }

  const body = input as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const company = typeof body.company === 'string' ? body.company.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  const service = typeof body.service === 'string' ? body.service.trim() : 'general';

  const errors: string[] = [];

  if (!name || name.length < 2 || name.length > 120) {
    errors.push('Name must be between 2 and 120 characters.');
  }

  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('A valid email address is required.');
  }

  if (company.length > 160) {
    errors.push('Company name is too long.');
  }

  if (!message || message.length < 10 || message.length > 5000) {
    errors.push('Message must be between 10 and 5000 characters.');
  }

  if (service.length > 80) {
    errors.push('Service field is too long.');
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      name,
      email,
      company,
      message,
      service,
    },
  };
}

function createSmtpTransport() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : null;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !port || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: {
      user,
      pass,
    },
  });
}

async function sendViaSmtp(payload: ContactPayload) {
  const transporter = createSmtpTransport();
  if (!transporter) {
    throw new Error('SMTP provider not configured.');
  }

  const from = process.env.SMTP_FROM ?? INBOX_EMAIL;
  const subject = `New contact inquiry (${payload.service}) from ${payload.name}`;

  const text = [
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    `Company: ${payload.company || 'N/A'}`,
    `Service: ${payload.service}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  await transporter.sendMail({
    from,
    to: INBOX_EMAIL,
    replyTo: payload.email,
    subject,
    text,
  });
}

async function sendViaWebhook(payload: ContactPayload) {
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
  if (!webhookUrl) {
    throw new Error('Webhook provider not configured.');
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(process.env.CONTACT_WEBHOOK_AUTH
        ? { Authorization: `Bearer ${process.env.CONTACT_WEBHOOK_AUTH}` }
        : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Webhook provider failed with status ${response.status}.`);
  }
}

export async function POST(request: NextRequest) {
  const requestId = randomUUID();

  try {
    const raw = await request.json();
    const validation = validatePayload(raw);

    if (!validation.ok) {
      console.warn('[contact] validation_failed', {
        requestId,
        errors: validation.errors,
      });

      return NextResponse.json(
        {
          error: 'Please correct the highlighted fields and try again.',
          validationErrors: validation.errors,
          fallback: getFallbackChannels(),
          requestId,
        },
        { status: 400 },
      );
    }

    const payload = validation.value;
    const providerErrors: Array<{ provider: string; error: string }> = [];

    try {
      await sendViaSmtp(payload);
      console.info('[contact] sent_via_smtp', {
        requestId,
        email: payload.email,
        service: payload.service,
      });

      return NextResponse.json({ ok: true, requestId }, { status: 200 });
    } catch (error) {
      providerErrors.push({
        provider: 'smtp',
        error: error instanceof Error ? error.message : String(error),
      });
    }

    try {
      await sendViaWebhook(payload);
      console.info('[contact] sent_via_webhook', {
        requestId,
        email: payload.email,
        service: payload.service,
      });

      return NextResponse.json({ ok: true, requestId }, { status: 200 });
    } catch (error) {
      providerErrors.push({
        provider: 'webhook',
        error: error instanceof Error ? error.message : String(error),
      });
    }

    console.error('[contact] provider_delivery_failed', {
      requestId,
      email: payload.email,
      service: payload.service,
      providerErrors,
    });

    return NextResponse.json(
      {
        error: 'We could not deliver your message right now. Please use the fallback contact options below.',
        fallback: getFallbackChannels(),
        requestId,
      },
      { status: 503 },
    );
  } catch (error) {
    console.error('[contact] unhandled_error', {
      requestId,
      error: error instanceof Error ? error.message : String(error),
    });

    return NextResponse.json(
      {
        error: 'Failed to process your message. Please use the fallback contact options below.',
        fallback: getFallbackChannels(),
        requestId,
      },
      { status: 500 },
    );
  }
}
