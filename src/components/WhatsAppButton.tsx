'use client';

import { usePathname } from 'next/navigation';

const WHATSAPP_NUMBER = '919911220228';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

export default function WhatsAppButton() {
  const pathname = usePathname();

  // Hide floating chat button during live exams
  if (pathname?.includes('/exam')) {
    return null;
  }

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat on WhatsApp (+91 99112 20228)"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-950/20 transition-all duration-200 hover:scale-105 hover:bg-[#1ebe5d] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 print:hidden"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 32 32"
        className="h-7 w-7 fill-current"
        aria-hidden="true"
      >
        <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.352.615 4.648 1.784 6.669L2.667 29.333l6.835-1.792a13.28 13.28 0 0 0 6.502 1.7h.006c7.36 0 13.323-5.973 13.323-13.337S23.368 2.667 16.004 2.667zm7.767 18.938c-.329.927-1.916 1.773-2.648 1.883-.684.101-1.551.144-2.504-.159-.578-.183-1.32-.427-2.268-.837-3.991-1.724-6.598-5.735-6.797-6-.198-.266-1.622-2.159-1.622-4.117 0-1.959 1.026-2.922 1.391-3.321.364-.399.795-.498 1.06-.498.265 0 .53.003.762.014.244.012.572-.093.895.683.329.794 1.124 2.742 1.223 2.941.099.199.165.431.033.697-.133.266-.199.431-.398.664-.199.232-.419.519-.598.697-.199.199-.406.415-.174.813.232.398 1.031 1.701 2.214 2.755 1.522 1.356 2.806 1.776 3.204 1.975.398.199.63.166.862-.1.232-.266.994-1.161 1.259-1.559.265-.398.53-.332.895-.199.365.133 2.318 1.094 2.716 1.293.398.199.663.299.762.465.099.166.099.961-.23 1.888z" />
      </svg>
    </a>
  );
}
