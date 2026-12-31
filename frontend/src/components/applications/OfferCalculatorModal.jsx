import { useState, useMemo } from 'react';
import { IndianRupee, Scale, X, Award } from 'lucide-react';
import { calculateIndiaTakeHome } from '../../utils/salaryUtils';

function formatInr(amount) {
  return `₹${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

export default function OfferCalculatorModal({ isOpen, onClose, initialOffers = [] }) {
  const [offerA, setOfferA] = useState(() => ({
    label: initialOffers[0]?.company_name
      ? `${initialOffers[0].company_name} — ${initialOffers[0].role_title || 'Offer A'}`
      : 'Offer A (Target)',
    baseLpa: 18,
    bonusLpa: 2,
    esopLpa: 4,
  }));

  const [offerB, setOfferB] = useState(() => ({
    label: initialOffers[1]?.company_name
      ? `${initialOffers[1].company_name} — ${initialOffers[1].role_title || 'Offer B'}`
      : 'Offer B (Comparison)',
    baseLpa: 20,
    bonusLpa: 1.5,
    esopLpa: 1,
  }));

  const calcA = useMemo(() => calculateIndiaTakeHome(offerA), [offerA]);
  const calcB = useMemo(() => calculateIndiaTakeHome(offerB), [offerB]);

  if (!isOpen) return null;

  const betterMonthly =
    calcA.monthlyBaseInHand === calcB.monthlyBaseInHand
      ? 'tie'
      : calcA.monthlyBaseInHand > calcB.monthlyBaseInHand
      ? 'A'
      : 'B';

  const offerPanels = [
    { key: 'A', state: offerA, setState: setOfferA, calc: calcA, badgeColor: 'text-indigo-400 bg-indigo-500/15 border-indigo-500/30' },
    { key: 'B', state: offerB, setState: setOfferB, calc: calcB, badgeColor: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="India CTC and Offer Comparison Calculator"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-100 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">India CTC &amp; Offer Comparison</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Compare Fixed Base, Variable Bonus, ESOPs &amp; estimated monthly take-home (New Tax Regime estimate).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer calculator"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {offerPanels.map(({ key, state, setState, calc, badgeColor }) => {
            const isWinner = betterMonthly === key;
            return (
              <div
                key={key}
                className={`rounded-2xl border p-4 space-y-3.5 ${
                  isWinner ? 'border-emerald-500/40 bg-slate-950/90' : 'border-slate-800 bg-slate-950/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${badgeColor}`}>
                    Offer {key}
                  </span>
                  {isWinner && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <Award className="w-3.5 h-3.5" />
                      Higher Monthly Cash
                    </span>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-400 block mb-1">Company / Role Label</label>
                  <input
                    type="text"
                    value={state.label}
                    onChange={(e) => setState((prev) => ({ ...prev, label: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">Fixed (LPA ₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={state.baseLpa}
                      onChange={(e) => setState((prev) => ({ ...prev, baseLpa: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">Bonus (LPA ₹)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={state.bonusLpa}
                      onChange={(e) => setState((prev) => ({ ...prev, bonusLpa: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-semibold text-slate-400 block mb-1">ESOP/yr (LPA)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={state.esopLpa}
                      onChange={(e) => setState((prev) => ({ ...prev, esopLpa: e.target.value }))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Est. Monthly In-Hand (Base)</span>
                    <span className="font-mono font-extrabold text-emerald-400 text-sm flex items-center">
                      <IndianRupee className="w-3.5 h-3.5" />
                      {Math.round(calc.monthlyBaseInHand).toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Annual Cash (Post-Tax Est.)</span>
                    <span className="font-mono font-semibold text-white">{formatInr(calc.annualInHandCash)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Total Headline CTC</span>
                    <span className="font-mono text-indigo-300 font-semibold">₹{calc.totalCtcLpa} LPA</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Est. Income Tax + Cess</span>
                    <span className="font-mono text-slate-400">{formatInr(calc.estimatedTaxAnnual)}/yr</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Note: Estimates follow simplified FY 2025-26 New Tax Regime slabs (₹75,000 standard deduction + 4% cess). Actual payslips depend on your employer&apos;s HRA/PF structure and bonus payout schedule.
        </p>
      </div>
    </div>
  );
}
