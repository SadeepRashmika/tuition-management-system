import { useEffect, useId, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff, Upload, Keyboard, RefreshCw, QrCode, ScanLine } from 'lucide-react';
import toast from 'react-hot-toast';

export default function QRScannerPanel({
  onScan,
  disabled = false
}) {
  const uniqueId = useId().replace(/:/g, '');
  const readerElementId = `qr-reader-${uniqueId}`;
  const fileInputRef = useRef(null);
  const scannerRef = useRef(null);
  const lastScanRef = useRef({ code: '', time: 0 });
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;

  const [scanning, setScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [manualCode, setManualCode] = useState('');

  const stopCamera = async () => {
    const instance = scannerRef.current;
    if (!instance) {
      setScanning(false);
      return;
    }
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      await instance.clear();
    } catch (err) {
      // Ignore stop errors if already stopped
    } finally {
      scannerRef.current = null;
      setScanning(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleDecoded = (decodedText, isContinuousCamera = false) => {
    const clean = String(decodedText || '').trim();
    if (!clean) return;

    if (isContinuousCamera) {
      const now = Date.now();
      if (
        lastScanRef.current.code === clean &&
        now - lastScanRef.current.time < 2500
      ) {
        return;
      }
      lastScanRef.current = { code: clean, time: now };
    }

    onScanRef.current?.(clean);
  };

  const startCamera = async (cameraIdOverride = null) => {
    if (disabled) {
      toast.error('Please select a class first');
      return;
    }
    setCameraError('');
    await stopCamera();

    try {
      const availableCameras = await Html5Qrcode.getCameras();
      setCameras(availableCameras || []);

      if (!availableCameras || availableCameras.length === 0) {
        setCameraError('No camera detected on this device. You can upload a QR image or use a USB scanner / Reg No below.');
        return;
      }

      const preferredCam =
        cameraIdOverride ||
        selectedCameraId ||
        availableCameras.find((c) => /back|rear|environment/i.test(c.label))?.id ||
        availableCameras[0].id;

      setSelectedCameraId(preferredCam);

      const html5QrCode = new Html5Qrcode(readerElementId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        preferredCam,
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
          aspectRatio: 1.333
        },
        (decodedText) => handleDecoded(decodedText, true),
        () => {}
      );

      setScanning(true);
    } catch (err) {
      const msg = err?.message || 'Camera permission denied or unavailable.';
      setCameraError(msg);
      setScanning(false);
    }
  };

  const handleCameraSwitch = async (newId) => {
    setSelectedCameraId(newId);
    if (scanning) {
      await startCamera(newId);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (disabled) {
      toast.error('Please select a class first');
      return;
    }

    try {
      let instance = scannerRef.current;
      let createdTemp = false;
      if (!instance || scanning) {
        // Use a dedicated temporary hidden container when camera isn't stopped or use existing stopped instance
        if (scanning) {
          await stopCamera();
        }
        instance = new Html5Qrcode(readerElementId);
        createdTemp = true;
      }
      const decoded = await instance.scanFile(file, false);
      if (createdTemp) {
        try {
          await instance.clear();
        } catch {}
      }
      handleDecoded(decoded, false);
    } catch (err) {
      toast.error('Could not read a QR code from that image');
    }
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    if (disabled) {
      toast.error('Please select a class first');
      return;
    }
    handleDecoded(manualCode.trim(), false);
    setManualCode('');
  };

  return (
    <div className="rounded-3xl border border-emerald-200/80 dark:border-emerald-900/50 bg-gradient-to-br from-emerald-50/50 via-white to-teal-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/30 p-4 sm:p-5 space-y-4">
      {/* Top Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-600/20">
            <ScanLine className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              QR Code Card Scanner
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Scan student QR card via camera, USB scanner, or image upload
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold self-start sm:self-auto">
          Marks Present Automatically
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Camera Feed Box */}
        <div className="lg:col-span-6 space-y-2.5">
          <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-emerald-200 dark:border-slate-700 bg-slate-950/95 min-h-[240px] flex flex-col items-center justify-center">
            <div id={readerElementId} className="w-full" />

            {!scanning && (
              <div className="p-6 text-center space-y-3">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 flex items-center justify-center mx-auto">
                  <QrCode className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Camera Scanner Ready</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Click "Start Camera" to scan student QR cards live
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => startCamera()}
                  disabled={disabled}
                  className="btn-primary text-xs py-2 px-4"
                >
                  <Camera className="w-4 h-4" /> Start Camera
                </button>
              </div>
            )}
          </div>

          {/* Camera Action Row */}
          <div className="flex flex-wrap items-center gap-2">
            {scanning ? (
              <button
                type="button"
                onClick={stopCamera}
                className="btn-danger text-xs py-1.5 px-3"
              >
                <CameraOff className="w-3.5 h-3.5" /> Stop Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startCamera()}
                disabled={disabled}
                className="btn-secondary text-xs py-1.5 px-3"
              >
                <Camera className="w-3.5 h-3.5" /> Start Camera
              </button>
            )}

            {cameras.length > 1 && (
              <div className="flex items-center gap-1.5 flex-1 min-w-[160px]">
                <RefreshCw className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <select
                  value={selectedCameraId}
                  onChange={(e) => handleCameraSwitch(e.target.value)}
                  className="input text-xs py-1.5 rounded-xl"
                >
                  {cameras.map((cam, idx) => (
                    <option key={cam.id} value={cam.id}>
                      {cam.label || `Camera ${idx + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              <Upload className="w-3.5 h-3.5" /> Scan Image
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {cameraError && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300">
              {cameraError}
            </div>
          )}
        </div>

        {/* Right: USB Scanner / Quick Manual Entry */}
        <div className="lg:col-span-6 space-y-3">
          <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-3">
            <div className="flex items-center gap-2">
              <Keyboard className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">
                USB Barcode/QR Scanner or Manual Student ID
              </h4>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Focus the box below when using a handheld USB QR scanner, or type a Student Reg No (e.g. <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">STU20241001</span>) and press Enter.
            </p>
            <form onSubmit={handleManualSubmit} className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Scan QR or enter STU20241001..."
                disabled={disabled}
                className="input text-xs py-2 font-mono flex-1"
              />
              <button
                type="submit"
                disabled={disabled || !manualCode.trim()}
                className="btn-primary text-xs py-2 px-4 shrink-0"
              >
                Mark Card
              </button>
            </form>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            <p className="font-bold text-emerald-700 dark:text-emerald-300">How QR Card Marking Works:</p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
              <li>Students automatically receive a unique QR Card upon registration.</li>
              <li>Scanning marks their attendance immediately and checks monthly fee status.</li>
              <li>You can still adjust any student manually in the roster below.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
