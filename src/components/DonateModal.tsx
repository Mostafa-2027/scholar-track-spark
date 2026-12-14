import { useState } from 'react';
import { X, Heart, Copy, Check } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export default function DonateModal({ onClose }: Props) {
  const [copied, setCopied] = useState(false);
  const wallet = '01000000000'; // ضع رقم محفظتك هنا

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(wallet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="card p-8 max-w-md w-full animate-pop-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 left-4 text-slate-400 hover:text-white transition-colors">
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-rose-500/15 mb-4">
            <Heart className="w-8 h-8 text-rose-400 fill-rose-400" />
          </div>
          <h3 className="text-2xl font-black mb-2">ادعم استمرار المنصة</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            المنصة مجانية بالكامل لكل طلاب الثانوية العامة. تبرعك — مهما كان صغيرًا — يساعدنا على تحسين المحتوى وإضافة مواد جديدة.
          </p>
        </div>

        <div className="rounded-2xl border border-night-700 bg-night-800/60 p-5 text-center">
          <div className="text-slate-400 text-xs mb-2">محفظة إلكترونية</div>
          <div className="text-2xl font-black tracking-widest mb-3" dir="ltr">{wallet}</div>
          <button onClick={copy} className="btn-ghost text-sm w-full">
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'تم النسخ' : 'نسخ الرقم'}
          </button>
        </div>

        <p className="text-slate-500 text-xs text-center mt-5">جزاك الله خيرًا على دعمك — وكل التوفيق في دراستك.</p>
      </div>
    </div>
  );
}
