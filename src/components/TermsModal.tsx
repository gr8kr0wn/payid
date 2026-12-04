import React from 'react';
import { TERMS_AND_CONDITIONS } from '../data/terms';
import { X, ShieldAlert, FileText, CheckCircle2 } from 'lucide-react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept?: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ isOpen, onClose, onAccept }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div 
        className="bg-gaming-surface border border-gaming-border rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-gaming-border flex items-center justify-between bg-gaming-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gaming-accent/15 border border-gaming-accent/30 flex items-center justify-center text-gaming-accent-soft">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold uppercase tracking-wide text-white leading-none flex items-center gap-2">
                Terms & Conditions
                <span className="text-[10px] bg-gaming-accent/15 text-gaming-accent-soft px-2 py-0.5 rounded font-mono normal-case tracking-normal">
                  v{TERMS_AND_CONDITIONS.version}
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 mt-1">
                Digital goods & regional policy • Updated {TERMS_AND_CONDITIONS.lastUpdated}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close Terms and Conditions modal"
            className="flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-gaming-hover transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Highlight Callout */}
        <div className="px-5 py-3 bg-red-500/[0.08] border-b border-red-500/20 flex items-start gap-3 text-red-200/90 text-xs">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-red-300 font-bold block mb-0.5">Mandatory notice:</strong>
            {TERMS_AND_CONDITIONS.summary}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-400 leading-relaxed">
          {TERMS_AND_CONDITIONS.sections.map((section) => (
            <div key={section.id} className="p-4 rounded-xl bg-gaming-card border border-gaming-border">
              <h3 className="font-bold text-white text-sm mb-2 flex items-center gap-2">
                <span className="text-gaming-accent-soft">§</span> {section.title}
              </h3>
              <p className="text-slate-400 text-xs sm:text-sm whitespace-pre-line">
                {section.content}
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gaming-border bg-gaming-card flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            By accepting, you acknowledge and agree to these terms.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="btn-ghost text-xs px-4 py-2"
            >
              Close
            </button>
            {onAccept && (
              <button
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="btn-primary text-xs px-5 py-2.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>I Understand & Accept</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
