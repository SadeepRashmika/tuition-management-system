import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, QrCode, ShieldCheck } from 'lucide-react';
import { buildStudentQrCode } from '../utils/qrHelper';
import toast from 'react-hot-toast';

export default function StudentQRCard({
  regNo,
  qrCode,
  fullName,
  grade,
  school,
  status,
  compact = false
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const resolvedValue = qrCode || buildStudentQrCode(regNo);

  useEffect(() => {
    let active = true;
    if (!resolvedValue) return;
    QRCode.toDataURL(resolvedValue, {
      width: 360,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });
    return () => {
      active = false;
    };
  }, [resolvedValue]);

  const handleDownloadCard = async () => {
    if (!qrDataUrl) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 820;
      const ctx = canvas.getContext('2d');

      // Card background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top gradient header
      const grad = ctx.createLinearGradient(0, 0, canvas.width, 150);
      grad.addColorStop(0, '#059669');
      grad.addColorStop(1, '#0d9488');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, 150);

      // Header text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TUITIONPRO LMS', canvas.width / 2, 65);
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = '#d1fae5';
      ctx.fillText('DIGITAL STUDENT ATTENDANCE QR CARD', canvas.width / 2, 105);

      // QR image box
      const img = new Image();
      img.src = qrDataUrl;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.strokeRect(140, 190, 360, 360);
      ctx.drawImage(img, 150, 200, 340, 340);

      // Student info
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(fullName || 'Registered Student', canvas.width / 2, 610);

      ctx.fillStyle = '#059669';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(regNo || '', canvas.width / 2, 655);

      if (grade || school) {
        ctx.fillStyle = '#475569';
        ctx.font = '18px sans-serif';
        const sub = [grade, school].filter(Boolean).join(' • ');
        ctx.fillText(sub.slice(0, 48), canvas.width / 2, 695);
      }

      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px sans-serif';
      ctx.fillText('Present this QR code to the Card Marker or Teacher at class entry', canvas.width / 2, 765);

      const link = document.createElement('a');
      link.download = `TuitionPro-QR-${regNo || 'Student'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('QR Card downloaded!');
    } catch (err) {
      toast.error('Failed to export QR card');
    }
  };

  const handlePrintCard = () => {
    if (!qrDataUrl) return;
    const printWin = window.open('', '_blank', 'width=480,height=640');
    if (!printWin) {
      toast.error('Please allow popups to print the QR Card');
      return;
    }
    const safeName = String(fullName || 'Student').replace(/</g, '&lt;');
    const safeReg = String(regNo || '').replace(/</g, '&lt;');
    const safeSub = [grade, school].filter(Boolean).join(' • ').replace(/</g, '&lt;');

    printWin.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Student QR Card - ${safeReg}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f8fafc; }
            .card { width: 320px; background: #fff; border-radius: 20px; overflow: hidden; border: 2px solid #cbd5e1; text-align: center; box-shadow: 0 10px 25px rgba(0,0,0,0.08); }
            .head { background: linear-gradient(135deg, #059669, #0d9488); color: #fff; padding: 18px 16px; }
            .head h1 { margin: 0; font-size: 18px; letter-spacing: 0.5px; }
            .head p { margin: 4px 0 0; font-size: 10px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1px; }
            .body { padding: 20px; }
            .qr { width: 210px; height: 210px; border: 1px solid #e2e8f0; border-radius: 12px; padding: 6px; }
            .name { font-size: 17px; font-weight: 800; color: #0f172a; margin: 14px 0 4px; }
            .reg { font-family: monospace; font-size: 16px; font-weight: 800; color: #059669; margin: 0 0 6px; }
            .sub { font-size: 12px; color: #64748b; margin: 0 0 12px; }
            .foot { font-size: 10px; color: #94a3b8; border-top: 1px dashed #e2e8f0; padding-top: 10px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="head">
              <h1>TuitionPro LMS</h1>
              <p>Student Attendance QR Card</p>
            </div>
            <div class="body">
              <img class="qr" src="${qrDataUrl}" alt="Student QR" />
              <div class="name">${safeName}</div>
              <div class="reg">${safeReg}</div>
              ${safeSub ? `<div class="sub">${safeSub}</div>` : ''}
              <div class="foot">Scan at class entrance for instant attendance</div>
            </div>
          </div>
          <script>window.onload = function(){ window.print(); };</script>
        </body>
      </html>
    `);
    printWin.document.close();
  };

  if (!regNo) return null;

  return (
    <div className={`rounded-3xl border border-emerald-200/80 dark:border-emerald-900/50 bg-gradient-to-br from-white via-emerald-50/35 to-teal-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 overflow-hidden shadow-sm ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-sm">
            <QrCode className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="text-xs font-black text-slate-900 dark:text-white tracking-tight">
              Digital Attendance QR Card
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Scan by Card Marker or Teacher
            </p>
          </div>
        </div>
        {status && (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
            status === 'approved'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
          }`}>
            {status}
          </span>
        )}
      </div>

      <div className={`flex ${compact ? 'flex-row items-center gap-4' : 'flex-col sm:flex-row items-center gap-5'}`}>
        {/* High-contrast white QR frame so dark mode never breaks scanning */}
        <div className="bg-white p-2.5 rounded-2xl border-2 border-emerald-100 shadow-md shrink-0">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR Code for ${regNo}`}
              className={compact ? 'w-28 h-28' : 'w-36 h-36'}
            />
          ) : (
            <div className={`${compact ? 'w-28 h-28' : 'w-36 h-36'} flex items-center justify-center bg-slate-100 rounded-xl text-xs text-slate-400`}>
              Generating...
            </div>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
          {fullName && (
            <p className="text-sm font-black text-slate-900 dark:text-white truncate">
              {fullName}
            </p>
          )}
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200/70 dark:border-emerald-800/60">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="font-mono text-xs font-black text-emerald-700 dark:text-emerald-300 tracking-wider">
              {regNo}
            </span>
          </div>
          {(grade || school) && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {[grade, school].filter(Boolean).join(' • ')}
            </p>
          )}
          <p className="text-[10px] text-slate-400 font-mono truncate">
            QR ID: {resolvedValue}
          </p>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={!qrDataUrl}
              className="btn-primary text-[11px] py-1.5 px-3"
            >
              <Download className="w-3.5 h-3.5" /> Download QR
            </button>
            <button
              type="button"
              onClick={handlePrintCard}
              disabled={!qrDataUrl}
              className="btn-secondary text-[11px] py-1.5 px-3"
            >
              <Printer className="w-3.5 h-3.5" /> Print Card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
