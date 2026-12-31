import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, Download, Copy, Check, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PortfolioQrModal({
  isOpen,
  onClose,
  portfolioUrl,
  candidateName = 'Candidate',
  headline = '',
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isOpen || !portfolioUrl) return undefined;

    QRCode.toDataURL(portfolioUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [isOpen, portfolioUrl]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopied(true);
      toast.success('Portfolio URL copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy URL');
    }
  };

  const handleDownloadCard = () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 520, 640);

    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 480, 600);

    ctx.fillStyle = '#a5b4fc';
    ctx.font = 'bold 14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAREERPILOT AI  •  VERIFIED PORTFOLIO', 260, 68);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Inter, system-ui, sans-serif';
    ctx.fillText(String(candidateName).slice(0, 30), 260, 112);

    if (headline) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px Inter, system-ui, sans-serif';
      ctx.fillText(String(headline).slice(0, 48), 260, 140);
    }

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(100, 175, 320, 320);
      ctx.drawImage(img, 100, 175, 320, 320);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '13px Inter, system-ui, sans-serif';
      ctx.fillText('Scan to inspect verified skills, scores & projects', 260, 540);

      ctx.fillStyle = '#818cf8';
      ctx.font = '11px Inter, system-ui, sans-serif';
      ctx.fillText(String(portfolioUrl).slice(0, 60), 260, 574);

      const link = document.createElement('a');
      link.download = 'careerpilot-portfolio-qr.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Portfolio QR badge downloaded!');
    };
    img.src = qrDataUrl;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Portfolio QR Badge</h3>
              <p className="text-[11px] text-slate-400">Add to resumes or recruiter decks</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close QR modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-white p-4 flex flex-col items-center justify-center gap-2 shadow-inner">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Portfolio QR Code" className="w-52 h-52" />
          ) : (
            <div className="w-52 h-52 flex items-center justify-center text-xs text-slate-500">
              Generating QR...
            </div>
          )}
          <span className="text-xs font-bold text-slate-900 truncate max-w-full">{candidateName}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 py-2.5 text-xs font-semibold text-slate-200 transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Link'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={!qrDataUrl}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
