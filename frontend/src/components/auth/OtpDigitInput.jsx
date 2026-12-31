import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function OtpDigitInput({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  autoFocus = true,
  hasError = false,
}) {
  const inputRefs = useRef([]);
  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [autoFocus]);

  const focusBox = (index) => {
    const clamped = Math.max(0, Math.min(length - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select?.();
  };

  const updateAt = (index, char) => {
    const nextDigits = [...digits];
    nextDigits[index] = char;
    onChange(nextDigits.join('').slice(0, length));
  };

  const handleChange = (index, e) => {
    const raw = e.target.value.replace(/\D/g, '');
    if (!raw) {
      updateAt(index, '');
      return;
    }

    // Handle multi-digit paste/autofill directly inside one box
    if (raw.length > 1) {
      const next = [...digits];
      for (let i = 0; i < raw.length && index + i < length; i += 1) {
        next[index + i] = raw[i];
      }
      onChange(next.join('').slice(0, length));
      focusBox(Math.min(length - 1, index + raw.length));
      return;
    }

    updateAt(index, raw);
    if (index < length - 1) {
      focusBox(index + 1);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        e.preventDefault();
        updateAt(index, '');
      } else if (index > 0) {
        e.preventDefault();
        updateAt(index - 1, '');
        focusBox(index - 1);
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      focusBox(index - 1);
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      focusBox(index + 1);
    }
  };

  const handlePaste = (index, e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    e.preventDefault();
    const next = [...digits];
    const start = pasted.length >= length ? 0 : index;
    for (let i = 0; i < pasted.length && start + i < length; i += 1) {
      next[start + i] = pasted[i];
    }
    onChange(next.join('').slice(0, length));
    focusBox(Math.min(length - 1, start + pasted.length - 1));
  };

  return (
    <motion.div
      animate={hasError ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className="grid grid-cols-6 gap-2 sm:gap-2.5"
    >
      {digits.map((digit, index) => {
        const filled = Boolean(digit);
        return (
          <motion.div
            key={index}
            animate={{ scale: filled ? 1.03 : 1 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            className="relative"
          >
            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? 'one-time-code' : 'off'}
              maxLength={length}
              disabled={disabled}
              aria-label={`Verification digit ${index + 1}`}
              value={digit}
              onChange={(e) => handleChange(index, e)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)}
              onFocus={(e) => e.target.select()}
              className={`w-full h-12 sm:h-13 text-center text-lg font-mono font-bold rounded-xl border bg-slate-950/90 text-white focus:outline-none transition-all disabled:opacity-50 ${
                hasError
                  ? 'border-red-500/70 ring-2 ring-red-500/20'
                  : filled
                  ? 'border-emerald-500/70 ring-2 ring-emerald-500/15'
                  : 'border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/25'
              }`}
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
}
