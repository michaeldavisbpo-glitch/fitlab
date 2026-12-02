"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { t } from "@/lib/i18n";
import { SITE_NAME } from "@/lib/config";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="flex items-center" aria-label={SITE_NAME}>
              <Image
                src="/logo-mark.png"
                alt={SITE_NAME}
                width={364}
                height={480}
                priority
                className="h-14 w-auto"
              />
            </Link>
          </div>

          <div className="hidden md:flex gap-8">
            <Link href="/" className="text-gray-600 hover:text-brand font-medium transition-colors">{t.nav.home}</Link>
            <Link href="/#bestsellers" className="text-gray-600 hover:text-brand font-medium transition-colors">{t.nav.products}</Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/checkout" aria-label={t.nav.checkout} className="text-gray-900 hover:text-brand transition-colors relative">
              <ShoppingBag className="w-6 h-6" />
            </Link>
          </div>

          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={t.nav.openMenu}
              className="text-gray-900 hover:text-brand transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-gray-100"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              <Link href="/" className="block px-3 py-2 text-base font-medium text-gray-900 hover:bg-gray-50 rounded-md" onClick={() => setIsOpen(false)}>{t.nav.home}</Link>
              <Link href="/#bestsellers" className="block px-3 py-2 text-base font-medium text-gray-900 hover:bg-gray-50 rounded-md" onClick={() => setIsOpen(false)}>{t.nav.products}</Link>
              <Link href="/checkout" className="px-3 py-2 text-base font-medium text-brand flex items-center gap-2" onClick={() => setIsOpen(false)}>
                <ShoppingBag className="w-5 h-5" />
                <span>{t.nav.checkout}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
