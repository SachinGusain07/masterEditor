export const info: Record<string, [string, string]> = {
  about: [
    "About Master Editor",
    "Master Editor helps students, job seekers and anyone preparing online forms edit PDFs, resize and convert images without an account. All image processing runs in your browser.",
  ],
  privacy: [
    "Privacy & cookies",
    "Files and results remain in browser memory while editing. Downloads stay on your device. Cloud imports fetch a link directly from its host, which sees your IP and the requested URL. OCR runs locally and may cache language models. The separate certificate page processes your signing key and password locally without ads or analytics. We store your theme preference in local storage. Your hosting connection exposes request information such as IP address and page URL to the host. When enabled, Google AdSense and its partners may use cookies, IP addresses and browser or page information to deliver, personalize and measure ads. Use the privacy choices shown in your region to manage consent. Optional Google Analytics is separate. Your documents and images are not sent as advertising or analytics events. Avoid including personal information in URLs.",
  ],
  terms: [
    "Terms of use",
    "Process only images you have permission to use. Keep your originals and verify each export before submitting it. Tools are provided free of charge and may change. Do not misuse or interfere with the service.",
  ],
  disclaimer: [
    "Disclaimer",
    "Master Editor is independent and is not affiliated with any government or recruitment organization. Check current official instructions. File size alone does not guarantee acceptance.",
  ],
  ...(process.env.CONTACT_EMAIL
    ? { contact: ["Contact us", process.env.CONTACT_EMAIL] as [string, string] }
    : {}),
};
