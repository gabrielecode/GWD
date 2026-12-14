import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Language } from '../types/showcase';
import { TRANSLATIONS } from '../data/translations';

interface SocialShareButtonsProps {
  lang: Language;
  title?: string;
  url?: string;
  className?: string;
}

export function SocialShareButtons({
  lang,
  title,
  url,
  className = '',
}: SocialShareButtonsProps) {
  const t = TRANSLATIONS[lang];
  const [copied, setCopied] = useState(false);

  const resolvedUrl =
    url ||
    (typeof window !== 'undefined' ? window.location.href : 'https://www.kreativalab.ch/');
  const resolvedTitle =
    title ||
    (typeof document !== 'undefined'
      ? document.title
      : 'kreativalab — Digital Venture Studio & Agency');

  const encodedUrl = encodeURIComponent(resolvedUrl);
  const encodedText = encodeURIComponent(resolvedTitle);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(resolvedUrl);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="group"
      aria-label={t.share.label}
    >
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-[#A8A29E] mr-1">
        <Share2 className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
        <span>{t.share.label}</span>
      </span>

      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.share.label} su LinkedIn`}
        className="inline-flex items-center rounded-full border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap min-h-[34px]"
      >
        {t.share.linkedin}
      </a>

      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.share.label} su X`}
        className="inline-flex items-center rounded-full border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap min-h-[34px]"
      >
        {t.share.x}
      </a>

      <a
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t.share.label} su WhatsApp`}
        className="inline-flex items-center rounded-full border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] transition-colors whitespace-nowrap min-h-[34px]"
      >
        {t.share.whatsapp}
      </a>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={t.share.copyLink}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-[#F3F1EC] px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer whitespace-nowrap min-h-[34px]"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-[#15803D] dark:text-[#22C55E]" aria-hidden="true" />
            <span>{t.share.copied}</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 text-[#57534E] dark:text-[#A8A29E]" aria-hidden="true" />
            <span>{t.share.copyLink}</span>
          </>
        )}
      </button>
    </div>
  );
}
