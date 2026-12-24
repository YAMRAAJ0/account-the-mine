const RESEND_API_URL = 'https://api.resend.com/emails'

const DEFAULT_FROM = 'Accounts Management <noreply@zynotech.in>'
const DEFAULT_ALERT_EMAIL = 'zynoquery@gmail.com'

const SENSITIVE_KEYS = new Set([
  'password',
  'password_hash',
  'otp',
  'otp_hash',
  'token',
  'auth-token',
  'secret',
])

const ENTITY_LABELS: Record<string, string> = {
  account: 'Cash Management',
  'client-accounts': 'Client Account',
  'client-transaction': 'Client Transaction',
  vendor: 'Vendor Account',
  'vendor-transaction': 'Vendor Transaction',
  expense: 'Expense',
  users: 'User Account',
  role_permissions: 'Role Permissions',
}

function getResendConfig() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim()
  const from = (process.env.OTP_FROM_EMAIL || DEFAULT_FROM).trim()
  const alertTo = (process.env.LOGIN_ALERT_EMAIL || DEFAULT_ALERT_EMAIL).trim()
  return { apiKey, from, alertTo }
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function formatIst(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'medium',
      hour12: true,
    }).format(date) + ' IST'
  } catch {
    return date.toISOString()
  }
}

function formatValue(val: unknown): string {
  if (val === null || val === undefined || val === '') return '—'
  if (typeof val === 'object') {
    if ('clientName' in (val as Record<string, unknown>)) {
      return String((val as Record<string, unknown>).clientName || '—')
    }
    if ('vendorName' in (val as Record<string, unknown>)) {
      return String((val as Record<string, unknown>).vendorName || '—')
    }
    if (Array.isArray(val)) {
      return `${val.length} item(s)`
    }
    const str = JSON.stringify(val)
    return str.length > 160 ? str.slice(0, 160) + '…' : str
  }
  const str = String(val)
  return str.length > 160 ? str.slice(0, 160) + '…' : str
}

function sanitizeRecord(record?: Record<string, unknown> | null): Record<string, unknown> {
  if (!record || typeof record !== 'object') return {}
  const clean: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(record)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) continue
    if (k === 'createdAt' || k === 'updatedAt') continue
    clean[k] = v
  }
  return clean
}

function pickRecordLabel(record?: Record<string, unknown> | null): string {
  if (!record) return ''
  const candidates = [
    record.voucherNo,
    record.clientName,
    record.vendorName,
    record.nameOfAccount,
    record.nameOfExpense,
    record.email,
    record.role,
  ]
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim()
    if (c && typeof c === 'object') {
      const nested =
        (c as Record<string, unknown>).clientName ||
        (c as Record<string, unknown>).vendorName
      if (typeof nested === 'string' && nested.trim()) return nested.trim()
    }
  }
  return ''
}

export function extractRequestMeta(req?: Request): { ip: string; userAgent: string } {
  if (!req) return { ip: 'unknown', userAgent: 'unknown' }
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  const userAgent = (req.headers.get('user-agent') || 'unknown').slice(0, 200)
  return { ip, userAgent }
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!domain) return email
  if (local.length <= 2) return `${local[0] || '*'}*@${domain}`
  return `${local.slice(0, 2)}${'*'.repeat(Math.min(5, Math.max(2, local.length - 2)))}${local.slice(-1)}@${domain}`
}

export async function sendEmail(params: {
  to: string | string[]
  subject: string
  html: string
  text?: string
}): Promise<{ ok: boolean; error?: string }> {
  const { apiKey, from } = getResendConfig()
  if (!apiKey) {
    console.warn('[email] RESEND_API_KEY is not configured; skipping email:', params.subject)
    return { ok: false, error: 'Email service is not configured.' }
  }

  try {
    const res = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(params.to) ? params.to : [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    })

    if (!res.ok) {
      const errBody = await res.text().catch(() => '')
      console.error(`[email] Resend API error (${res.status}):`, errBody)
      return { ok: false, error: `Failed to send email (${res.status}).` }
    }

    return { ok: true }
  } catch (err) {
    console.error('[email] Network error sending email:', err)
    return { ok: false, error: 'Email service unreachable.' }
  }
}

export async function sendOtpEmail(params: {
  to: string
  otp: string
  role: string
  expiresMinutes: number
}): Promise<{ ok: boolean; error?: string }> {
  const subject = `Your Login OTP: ${params.otp}`
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#f4f6fb;padding:24px;">
      <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:#0f172a;padding:20px 24px;color:#ffffff;">
          <div style="font-size:16px;font-weight:800;letter-spacing:-0.01em;">
            Accounts <span style="color:#f59e0b;">Management</span>
          </div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">One-Time Login Verification</div>
        </div>
        <div style="padding:24px;">
          <p style="margin:0 0 12px;color:#334155;font-size:14px;">
            Use the verification code below to complete your sign-in as <strong>${escapeHtml(params.role)}</strong>:
          </p>
          <div style="background:#f8fafc;border:1px dashed #cbd5e1;border-radius:12px;padding:18px;text-align:center;margin:18px 0;">
            <span style="font-size:32px;font-weight:800;letter-spacing:8px;color:#0f172a;font-family:monospace;">
              ${escapeHtml(params.otp)}
            </span>
          </div>
          <p style="margin:0 0 8px;color:#64748b;font-size:12px;">
            This code expires in <strong>${params.expiresMinutes} minutes</strong> and can only be used once.
          </p>
          <p style="margin:0;color:#94a3b8;font-size:12px;">
            If you did not request this code, please ignore this email and change your password.
          </p>
        </div>
      </div>
    </div>
  `
  const text = `Your Accounts Management login OTP is ${params.otp}. It expires in ${params.expiresMinutes} minutes.`
  return sendEmail({ to: params.to, subject, html, text })
}

export async function sendLoginAlertEmail(params: {
  userEmail: string
  role: string
  method?: string
  ip?: string
  userAgent?: string
  loginAt?: Date
}): Promise<void> {
  const { alertTo } = getResendConfig()
  if (!alertTo) return

  const when = formatIst(params.loginAt || new Date())
  const subject = `Login Alert: ${params.userEmail} (${params.role})`
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#f4f6fb;padding:24px;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:#0f172a;padding:18px 24px;color:#ffffff;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:15px;font-weight:800;">Accounts <span style="color:#f59e0b;">Management</span></div>
            <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Successful Login Alert</div>
          </div>
        </div>
        <div style="padding:20px 24px;">
          <table style="width:100%;border-collapse:collapse;font-size:13px;color:#334155;">
            <tr><td style="padding:7px 0;color:#64748b;width:120px;">User Email</td><td style="padding:7px 0;font-weight:700;color:#0f172a;">${escapeHtml(params.userEmail)}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Role</td><td style="padding:7px 0;"><span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:700;text-transform:uppercase;">${escapeHtml(params.role)}</span></td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Method</td><td style="padding:7px 0;">${escapeHtml(params.method || 'Password + Email OTP')}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Time</td><td style="padding:7px 0;">${escapeHtml(when)}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">IP Address</td><td style="padding:7px 0;font-family:monospace;">${escapeHtml(params.ip || 'unknown')}</td></tr>
            <tr><td style="padding:7px 0;color:#64748b;">Device / Agent</td><td style="padding:7px 0;font-size:11px;color:#64748b;">${escapeHtml(params.userAgent || 'unknown')}</td></tr>
          </table>
        </div>
      </div>
    </div>
  `
  const text = `Login Alert\nUser: ${params.userEmail} (${params.role})\nMethod: ${params.method || 'Password + Email OTP'}\nTime: ${when}\nIP: ${params.ip || 'unknown'}`
  await sendEmail({ to: alertTo, subject, html, text })
}

export type CrudAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'BULK_CREATE' | 'BULK_UPDATE'

export async function sendCrudAuditEmail(params: {
  action: CrudAction
  entity: string
  recordId?: string | number | null
  actor?: { id?: string; email?: string; role?: string } | null
  before?: Record<string, unknown> | null
  after?: Record<string, unknown> | null
  note?: string
  ip?: string
}): Promise<void> {
  const { alertTo } = getResendConfig()
  if (!alertTo) return

  const moduleLabel = ENTITY_LABELS[params.entity] || params.entity
  const actorEmail = params.actor?.email || 'system'
  const actorRole = params.actor?.role || 'unknown'
  const when = formatIst(new Date())
  const label = pickRecordLabel(params.after) || pickRecordLabel(params.before)

  const badgeStyles: Record<CrudAction, string> = {
    CREATE: 'background:#dcfce7;color:#166534;',
    BULK_CREATE: 'background:#dcfce7;color:#166534;',
    UPDATE: 'background:#fef3c7;color:#92400e;',
    BULK_UPDATE: 'background:#fef3c7;color:#92400e;',
    DELETE: 'background:#fee2e2;color:#991b1b;',
  }

  const cleanBefore = sanitizeRecord(params.before)
  const cleanAfter = sanitizeRecord(params.after)

  const rows: Array<[string, string, string?]> = []
  if (params.action === 'UPDATE' && params.before && params.after) {
    const keys = new Set([...Object.keys(cleanBefore), ...Object.keys(cleanAfter)])
    for (const k of keys) {
      const oldStr = formatValue(cleanBefore[k])
      const newStr = formatValue(cleanAfter[k])
      if (oldStr !== newStr) {
        rows.push([k, oldStr, newStr])
      }
    }
  } else {
    const target = params.action === 'DELETE' ? cleanBefore : cleanAfter
    for (const [k, v] of Object.entries(target)) {
      rows.push([k, formatValue(v)])
    }
  }

  const changesHtml =
    rows.length > 0
      ? `
        <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:14px;border:1px solid #e2e8f0;">
          <thead>
            <tr style="background:#f8fafc;color:#475569;text-align:left;">
              <th style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Field</th>
              ${
                params.action === 'UPDATE'
                  ? `<th style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Before</th>
                     <th style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">After</th>`
                  : `<th style="padding:8px 10px;border-bottom:1px solid #e2e8f0;">Value</th>`
              }
            </tr>
          </thead>
          <tbody>
            ${rows
              .slice(0, 20)
              .map(([k, v1, v2]) =>
                params.action === 'UPDATE'
                  ? `<tr>
                      <td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0f172a;">${escapeHtml(k)}</td>
                      <td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;color:#dc2626;">${escapeHtml(v1)}</td>
                      <td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;color:#15803d;font-weight:600;">${escapeHtml(v2 ?? '—')}</td>
                    </tr>`
                  : `<tr>
                      <td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;font-weight:600;color:#0f172a;">${escapeHtml(k)}</td>
                      <td style="padding:7px 10px;border-bottom:1px solid #f1f5f9;color:#334155;">${escapeHtml(v1)}</td>
                    </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      `
      : params.note
      ? `<p style="margin-top:12px;font-size:13px;color:#334155;">${escapeHtml(params.note)}</p>`
      : `<p style="margin-top:12px;font-size:12px;color:#64748b;">No field differences detected.</p>`

  const subject = `[${params.action}] ${moduleLabel}${label ? ` — ${label}` : ''} (by ${actorEmail})`
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#f4f6fb;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:#0f172a;padding:18px 24px;color:#ffffff;">
          <div style="font-size:15px;font-weight:800;">Accounts <span style="color:#f59e0b;">Management</span></div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">Activity Audit Alert</div>
        </div>
        <div style="padding:20px 24px;">
          <div style="margin-bottom:14px;">
            <span style="display:inline-block;padding:3px 10px;border-radius:999px;font-size:11px;font-weight:800;${badgeStyles[params.action]}">
              ${escapeHtml(params.action)}
            </span>
            <span style="font-size:15px;font-weight:700;color:#0f172a;margin-left:8px;">
              ${escapeHtml(moduleLabel)}${label ? ` · ${escapeHtml(label)}` : ''}
            </span>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:12px;color:#334155;">
            <tr><td style="padding:4px 0;color:#64748b;width:110px;">Done By</td><td style="padding:4px 0;"><strong>${escapeHtml(actorEmail)}</strong> (${escapeHtml(actorRole)})</td></tr>
            ${params.recordId ? `<tr><td style="padding:4px 0;color:#64748b;">Record ID</td><td style="padding:4px 0;font-family:monospace;">${escapeHtml(params.recordId)}</td></tr>` : ''}
            <tr><td style="padding:4px 0;color:#64748b;">Time</td><td style="padding:4px 0;">${escapeHtml(when)}</td></tr>
            ${params.ip ? `<tr><td style="padding:4px 0;color:#64748b;">IP Address</td><td style="padding:4px 0;font-family:monospace;">${escapeHtml(params.ip)}</td></tr>` : ''}
          </table>
          ${params.note && rows.length > 0 ? `<p style="margin:12px 0 0;font-size:12px;color:#475569;background:#f8fafc;padding:8px 10px;border-radius:8px;">${escapeHtml(params.note)}</p>` : ''}
          ${changesHtml}
        </div>
      </div>
    </div>
  `
  const text = `${params.action} ${moduleLabel}${label ? ` (${label})` : ''}\nBy: ${actorEmail} (${actorRole})\nTime: ${when}${params.recordId ? `\nID: ${params.recordId}` : ''}`

  await sendEmail({ to: alertTo, subject, html, text })
}

export async function sendPartyNotificationEmail(params: {
  to: string
  partyType: 'client' | 'vendor'
  partyName: string
  action: 'CREATE' | 'UPDATE' | 'DELETE'
  entity: 'client-accounts' | 'client-transaction' | 'vendor' | 'vendor-transaction'
  record?: Record<string, unknown> | null
}): Promise<void> {
  const recipient = (params.to || '').trim().toLowerCase()
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) return

  const isTransaction = params.entity.includes('transaction')
  const actionLabel =
    params.action === 'CREATE'
      ? 'Created'
      : params.action === 'UPDATE'
      ? 'Updated'
      : 'Removed'
  const subject = `${isTransaction ? 'Transaction' : 'Account'} ${actionLabel} — Accounts Management`
  const rec = params.record || {}
  const when = formatIst(new Date())

  const summaryRows: Array<[string, string]> = [
    [params.partyType === 'client' ? 'Client Name' : 'Vendor Name', params.partyName || '—'],
    ['Status', actionLabel],
    ['Date & Time', when],
  ]

  if (isTransaction) {
    if (rec.voucherNo) summaryRows.push(['Voucher No.', String(rec.voucherNo)])
    if (rec.totalAmount !== undefined && rec.totalAmount !== null) {
      summaryRows.push(['Total Amount', `₹${Number(rec.totalAmount).toFixed(2)}`])
    }
    const paidField = params.partyType === 'client' ? rec.totalAmountclient : rec.totalAmountvendor
    if (paidField !== undefined && paidField !== null) {
      summaryRows.push(['Paid Amount', `₹${Number(paidField).toFixed(2)}`])
    }
    if (rec.remainingAmount !== undefined && rec.remainingAmount !== null) {
      summaryRows.push(['Remaining Amount', `₹${Number(rec.remainingAmount).toFixed(2)}`])
    }
    if (rec.paymentstatus) {
      summaryRows.push(['Payment Status', String(rec.paymentstatus).toUpperCase()])
    }
    if (rec.description) {
      summaryRows.push(['Note', String(rec.description)])
    }
  } else {
    const mobile = params.partyType === 'client' ? rec.clientMobile : rec.vendorMobile
    if (mobile) summaryRows.push(['Mobile', String(mobile)])
    if (rec.query_license) summaryRows.push(['Query License', String(rec.query_license)])
    if (rec.mining_license) summaryRows.push(['Mining License', String(rec.mining_license)])
    const loc = [rec.near_village, rec.tehsil, rec.district, rec.state]
      .filter((v) => typeof v === 'string' && v.trim())
      .join(', ')
    if (loc) summaryRows.push(['Location', loc])
  }

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#f4f6fb;padding:24px;">
      <div style="max-width:540px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
        <div style="background:#0f172a;padding:18px 24px;color:#ffffff;">
          <div style="font-size:15px;font-weight:800;">Accounts <span style="color:#f59e0b;">Management</span></div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px;">${escapeHtml(isTransaction ? 'Transaction Notification' : 'Account Notification')}</div>
        </div>
        <div style="padding:20px 24px;">
          <p style="margin:0 0 14px;font-size:14px;color:#334155;">
            Hello <strong>${escapeHtml(params.partyName || 'Valued Partner')}</strong>, your ${isTransaction ? 'transaction' : 'account'} record has been <strong>${escapeHtml(actionLabel.toLowerCase())}</strong>. Here are the updated details:
          </p>
          <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #e2e8f0;">
            <tbody>
              ${summaryRows
                .map(
                  ([k, v]) => `
                    <tr>
                      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#64748b;width:150px;">${escapeHtml(k)}</td>
                      <td style="padding:8px 12px;border-bottom:1px solid #f1f5f9;color:#0f172a;font-weight:600;">${escapeHtml(v)}</td>
                    </tr>`,
                )
                .join('')}
            </tbody>
          </table>
          <p style="margin:14px 0 0;font-size:11px;color:#94a3b8;">
            This is an automated message from Accounts Management. Please reply or contact our office if you notice any discrepancy.
          </p>
        </div>
      </div>
    </div>
  `
  const text = `${isTransaction ? 'Transaction' : 'Account'} ${actionLabel}\n${summaryRows.map(([k, v]) => `${k}: ${v}`).join('\n')}`
  await sendEmail({ to: recipient, subject, html, text })
}
