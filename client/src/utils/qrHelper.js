/**
 * QR Code generation, payload parsing, and audio feedback helpers
 * for TuitionPro Student Card Marking.
 */

export const QR_PREFIX = 'TP:';

/**
 * Return YYYY-MM-DD in the user's local timezone (avoids UTC midnight shifts).
 */
export function getLocalDateString(d = new Date()) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Build the canonical QR payload string for a student registration number.
 */
export function buildStudentQrCode(regNo) {
  const clean = String(regNo || '').trim().toUpperCase();
  return clean ? `${QR_PREFIX}${clean}` : '';
}

/**
 * Parse a scanned QR payload (supports "TP:STU...", JSON, or raw "STU...").
 * Returns { regNo, raw }.
 */
export function parseStudentQrPayload(rawText) {
  const raw = String(rawText || '').trim();
  if (!raw) return { regNo: '', raw: '' };

  // 1. JSON payload format
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      const candidate = parsed.reg_no || parsed.regNo || parsed.qr_code || parsed.qrCode || '';
      if (candidate) {
        return parseStudentQrPayload(candidate);
      }
    } catch {
      // fall through to string parsing
    }
  }

  // 2. Canonical prefixed format: TP:STU20261234
  const upper = raw.toUpperCase();
  if (upper.startsWith(QR_PREFIX)) {
    return {
      regNo: upper.slice(QR_PREFIX.length).trim(),
      raw
    };
  }

  // 3. Alternative prefix e.g. TUITIONPRO:STU... or QR-STU...
  if (upper.startsWith('TUITIONPRO:')) {
    return {
      regNo: upper.slice('TUITIONPRO:'.length).trim(),
      raw
    };
  }
  if (upper.startsWith('QR-')) {
    return {
      regNo: upper.slice(3).trim(),
      raw
    };
  }

  // 4. Raw registration number or identifier
  return {
    regNo: upper,
    raw
  };
}

/**
 * Play a short subtle beep using Web Audio API (no external audio assets needed).
 */
export function playScanBeep(type = 'success') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.07);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.21);
    } else if (type === 'warning') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.26);
    } else {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(240, ctx.currentTime);
      osc.frequency.setValueAtTime(180, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.29);
    }

    osc.onended = () => {
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    };
  } catch {
    // Ignore audio errors when blocked by browser autoplay policy
  }
}
