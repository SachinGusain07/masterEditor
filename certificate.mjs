import { PDF, P12Signer } from "@libpdf/core";
const find = (s) => document.querySelector(s);
const form = find("form"),
  button = find("button"),
  link = find("[download]"),
  status = find("output");
function reset() {
  if (link.hasAttribute("href")) URL.revokeObjectURL(link.href);
  link.hidden = true;
  link.removeAttribute("href");
  status.textContent = "";
}
form.oninput = reset;
form.onsubmit = async (e) => {
  e.preventDefault();
  reset();
  const pdf = find("#doc").files[0],
    cert = find("#cert").files[0];
  if (pdf.size > 50000000 || cert.size > 5000000) {
    status.textContent = "Use a PDF under 50 MB and certificate under 5 MB.";
    return;
  }
  const controls = form.querySelectorAll("input,button");
  controls.forEach((c) => (c.disabled = true));
  status.textContent = "Opening certificate…";
  try {
    const signer = await P12Signer.create(
      new Uint8Array(await cert.arrayBuffer()),
      find("#pass").value,
    );
    status.textContent = "Signing…";
    const doc = await PDF.load(new Uint8Array(await pdf.arrayBuffer()));
    const { bytes } = await doc.sign({
      signer,
      reason: find("#reason").value || undefined,
    });
    link.href = URL.createObjectURL(
      new Blob([bytes], { type: "application/pdf" }),
    );
    link.hidden = false;
    status.textContent = "Signed. Verify the downloaded PDF in your reader.";
  } catch {
    status.textContent =
      "Signing failed. Check your password, signing key and PDF. Use an unencrypted PDF.";
  } finally {
    find("#pass").value = "";
    find("#cert").value = "";
    controls.forEach((c) => (c.disabled = false));
  }
};
