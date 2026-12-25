export const publisher = "ca-pub-5861439148430042";
export const adsenseSrc =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
  publisher;

// Public flag evaluated at build time. Enable only after publisher and CMP setup.
export const adsEnabled =
  process.env.NEXT_PUBLIC_ADSENSE_ENABLED === "true" &&
  process.env.NODE_ENV === "production";
