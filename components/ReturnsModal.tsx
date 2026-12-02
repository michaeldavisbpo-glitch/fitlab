"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, RefreshCw, ShieldCheck } from "lucide-react";
import { t } from "@/lib/i18n";

interface ReturnsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReturnsModal({ isOpen, onClose }: ReturnsModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            role="dialog"
            aria-modal="true"
            className="relative w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 shadow-2xl z-10 border border-gray-100"
          >
            <button
              onClick={onClose}
              className="absolute top-5 end-5 text-gray-400 hover:text-gray-900 transition-colors p-1 rounded-full hover:bg-gray-100"
              aria-label={t.returns.close}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center text-brand">
                <RefreshCw className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-xl text-gray-900">{t.returns.title}</h3>
            </div>

            {/* Placeholder policy text, to be confirmed */}
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-start gap-2 text-gray-700 leading-relaxed text-sm sm:text-base">
              <ShieldCheck className="w-5 h-5 text-brand flex-shrink-0 mt-0.5" />
              <p>{t.returns.body}</p>
            </div>

            <button
              onClick={onClose}
              className="mt-8 w-full bg-brand hover:bg-brand-hover text-white py-3.5 rounded-full font-bold text-sm transition-all shadow-md"
            >
              {t.returns.ok}
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
