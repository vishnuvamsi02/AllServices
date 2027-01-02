import { getThirdPartyStatus } from '../env';

export interface IntegrationDispatchResult {
  dispatched: boolean;
  configured: boolean;
  provider: string;
  detail: string;
}

export function logServerEvent(
  level: 'info' | 'warn' | 'error',
  scope: string,
  message: string,
  meta?: Record<string, unknown>
) {
  const record = {
    ts: new Date().toISOString(),
    level,
    scope,
    message,
    ...(meta ? { meta } : {}),
  };
  if (level === 'error') {
    console.error('[A2Z_SERVER]', JSON.stringify(record));
  } else if (level === 'warn') {
    console.warn('[A2Z_SERVER]', JSON.stringify(record));
  } else if (process.env.NODE_ENV !== 'test') {
    console.info('[A2Z_SERVER]', JSON.stringify(record));
  }
}

export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<IntegrationDispatchResult> {
  const status = getThirdPartyStatus();
  if (!status.emailResend) {
    return {
      dispatched: false,
      configured: false,
      provider: 'resend',
      detail: 'RESEND_API_KEY is not configured in environment variables.',
    };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || 'noreply@atozservices.in',
        to: params.to,
        subject: params.subject,
        html: params.html,
        ...(params.text ? { text: params.text } : {}),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      logServerEvent('error', 'email', 'Resend dispatch failed', { status: res.status, errText });
      return { dispatched: false, configured: true, provider: 'resend', detail: `HTTP ${res.status}` };
    }

    return { dispatched: true, configured: true, provider: 'resend', detail: 'Email dispatched' };
  } catch (err) {
    logServerEvent('error', 'email', 'Resend exception', { error: String(err) });
    return { dispatched: false, configured: true, provider: 'resend', detail: 'Network error' };
  }
}

export async function sendSmsNotification(params: {
  phone: string;
  message: string;
}): Promise<IntegrationDispatchResult> {
  const status = getThirdPartyStatus();
  if (status.smsTwilio) {
    try {
      const sid = process.env.TWILIO_ACCOUNT_SID!;
      const token = process.env.TWILIO_AUTH_TOKEN!;
      const from = process.env.TWILIO_FROM_NUMBER || '';
      const to = params.phone.startsWith('+') ? params.phone : `+91${params.phone}`;
      const body = new URLSearchParams({ To: to, From: from, Body: params.message });

      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      return {
        dispatched: res.ok,
        configured: true,
        provider: 'twilio',
        detail: res.ok ? 'SMS dispatched' : `Twilio HTTP ${res.status}`,
      };
    } catch (err) {
      logServerEvent('error', 'sms', 'Twilio error', { error: String(err) });
      return { dispatched: false, configured: true, provider: 'twilio', detail: 'SMS error' };
    }
  }

  return {
    dispatched: false,
    configured: false,
    provider: status.smsMsg91 ? 'msg91' : 'none',
    detail: 'No live SMS provider credentials (TWILIO_* / MSG91_AUTH_KEY) configured.',
  };
}
