import { useState } from 'react';

const KNOWN_COMPANY_LOGOS = {
  googledeepmind: '/logos/google-deepmind.svg',
  google: '/logos/google.svg',
  deepmind: '/logos/google-deepmind.svg',
  stripe: '/logos/stripe.svg',
  netflix: '/logos/netflix.svg',
  openai: '/logos/openai.svg',
  datadog: '/logos/datadog.svg',
  spotify: '/logos/spotify.svg',
  airbnb: '/logos/airbnb.svg',
  palantir: '/logos/palantir.svg',
  snowflake: '/logos/snowflake.svg',
  amazonwebservicesaws: '/logos/aws.svg',
  amazonwebservices: '/logos/aws.svg',
  aws: '/logos/aws.svg',
  amazon: '/logos/amazon.svg',
  microsoft: '/logos/microsoft.svg',
  apple: '/logos/apple.svg',
  meta: '/logos/meta.svg',
  nvidia: '/logos/nvidia.svg',
  adobe: '/logos/adobe.svg',
  salesforce: '/logos/salesforce.svg',
  ibm: '/logos/ibm.svg',
  intel: '/logos/intel.svg',
  qualcomm: '/logos/qualcomm.svg',
  oracle: '/logos/oracle.svg',
  cisco: '/logos/cisco.svg',
  samsung: '/logos/samsung.svg',
  linkedin: '/logos/linkedin.svg',
  paypal: '/logos/paypal.svg',
  jpmorganchase: '/logos/jpmorgan.svg',
  jpmorgan: '/logos/jpmorgan.svg',
  goldmansachs: '/logos/goldman-sachs.svg',
  accenture: '/logos/accenture.svg',
  deloitte: '/logos/deloitte.svg',
  tcs: '/logos/tcs.svg',
  tataconsultancyservices: '/logos/tcs.svg',
  infosys: '/logos/infosys.svg',
  flipkart: '/logos/flipkart.svg',
  zoho: '/logos/zoho.svg',
  linear: '/logos/linear.svg',
  cloudflare: '/logos/cloudflare.svg',
  anthropic: '/logos/anthropic.svg',
  razorpay: '/logos/razorpay.svg',
  swiggy: '/logos/swiggy.svg',
  phonepe: '/logos/phonepe.svg',
  zerodha: '/logos/zerodha.svg',
  postman: '/logos/postman.svg',
  atlassian: '/logos/atlassian.svg',
  uber: '/logos/uber.svg',
};

const SIZE_CLASSES = {
  xs: { box: 'h-8 w-8 rounded-lg p-1', text: 'text-[11px]' },
  sm: { box: 'h-10 w-10 rounded-xl p-1.5', text: 'text-xs' },
  md: { box: 'h-11 w-11 rounded-xl p-1.5', text: 'text-xs' },
  lg: { box: 'h-12 w-12 rounded-xl p-2', text: 'text-sm' },
  xl: { box: 'h-14 w-14 rounded-2xl p-2', text: 'text-lg' },
};

function resolveCompanyLogo(companyName, logoUrl) {
  const normalized = String(companyName || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  if (KNOWN_COMPANY_LOGOS[normalized]) {
    return KNOWN_COMPANY_LOGOS[normalized];
  }

  // Only honor explicit logoUrl if it is not a generic stock placeholder
  if (logoUrl && !logoUrl.includes('images.unsplash.com')) {
    return logoUrl;
  }

  // Partial fallback match for known company variations
  for (const [key, path] of Object.entries(KNOWN_COMPANY_LOGOS)) {
    if (normalized.includes(key) || (normalized.length >= 4 && key.includes(normalized))) {
      return path;
    }
  }

  return null;
}

export default function CompanyLogo({
  companyName = '',
  logoUrl = '',
  size = 'md',
  className = '',
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const sizeSpec = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const resolvedSrc = resolveCompanyLogo(companyName, logoUrl);
  const initials = (companyName || 'CO').trim().substring(0, 2).toUpperCase();

  if (!resolvedSrc || imgFailed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-indigo-50 to-slate-100 font-bold text-slate-700 shadow-inner dark:from-slate-800 dark:to-slate-900 dark:text-slate-200 border border-slate-200/60 dark:border-slate-700/60 ${sizeSpec.box} ${sizeSpec.text} ${className}`}
        title={companyName}
      >
        {initials}
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-white border border-slate-200/80 dark:border-slate-700/70 shadow-sm ${sizeSpec.box} ${className}`}
      title={companyName}
    >
      <img
        src={resolvedSrc}
        alt={`${companyName || 'Company'} logo`}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
