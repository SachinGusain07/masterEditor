export const info: Record<string, [string, string]> = {
  about: [
    "About Master Editor",
    "Master Editor helps students, job seekers and anyone preparing online forms edit PDFs, resize and convert images without an account. All image processing runs in your browser.",
  ],
  privacy: [
    "Privacy & cookies",
    "Files and results remain in browser memory while editing. Downloads stay on your device. We store your theme preference in local storage. Your hosting connection exposes request information such as IP address and page URL to the host. Optional Google advertising and analytics require separate configuration and consent. These services may use cookies and receive device and page information. Avoid including personal information in URLs.",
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
