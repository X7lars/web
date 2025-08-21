import React, { useState, useMemo } from "react";
import emailjs from 'emailjs-com';
import { ChevronRight, School, FileText } from "lucide-react";

const CONFIG = {
  client: "ucalgary",
  siteTitle: "UCalgary Scholarships",
  adminEmail: "larsafg7@gmail.com",
  applicationFeeUSD: 15,
  brand: {
    red: "#D6001C",
    darkRed: "#8B0012",
    yellow: "#FFC857",
  },
  cryptoGateways: [
    { code: "USDT", name: "USDT (TRC20/TRX)", demoAddress: "TMAap884dJDtsc3Hd9mRfU8JFkN7Hx1gSr" },
    { code: "USDC", name: "USDC (BEP20/BNB)", demoAddress: "0x99a7d33a05f6a67720d71fb6d358db9d789171cc" },
  ],
  emailJS: {
    serviceID: "YOUR_SERVICE_ID",
    templateID: "YOUR_TEMPLATE_ID",
    userID: "YOUR_USER_ID",
  }
};

const usd = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-black/90 text-white px-4 py-2 rounded-2xl shadow-2xl z-50 text-sm">
      {message}
      <button onClick={onClose} className="ml-3 underline">Dismiss</button>
    </div>
  );
}

function Input({ label, name, value, onChange, required }) {
  return (
    <div className="flex flex-col">
      <label className="font-medium text-sm mb-1">{label}{required && " *"}</label>
      <input type="text" name={name} value={value} onChange={onChange} required={required} className="border rounded-lg p-2" />
    </div>
  );
}

function FileInput({ label, onFile }) {
  return (
    <div className="flex flex-col">
      <label className="font-medium text-sm mb-1">{label}</label>
      <input type="file" onChange={(e) => onFile(e.target.files[0])} />
    </div>
  );
}

function ApplicationForm({ selectedScholarship, onPaidAndSubmitted }) {
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [crypto, setCrypto] = useState(CONFIG.cryptoGateways[0].code);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", nationality: "", program: "", statement: "", txid: "" });
  const [files, setFiles] = useState({ passport: null, transcript: null, resume: null });

  const handleFile = (key, file) => setFiles((f) => ({ ...f, [key]: file }));
  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const formValid = useMemo(() => form.firstName && form.lastName && /.+@.+\..+/.test(form.email) && files.passport && files.transcript && form.txid, [form, files]);
  const currentGateway = useMemo(() => CONFIG.cryptoGateways.find((g) => g.code === crypto), [crypto]);

  const copyToClipboard = async (text) => {
    try { await navigator.clipboard.writeText(text); setToast("Address copied to clipboard"); }
    catch { setToast("Copy failed — please copy manually"); }
  };

  const sendEmail = async () => {
    if (!formValid) {
      setToast("Complete all required fields including TXID.");
      return;
    }

    const formData = new FormData();
    formData.append("firstName", form.firstName);
    formData.append("lastName", form.lastName);
    formData.append("email", form.email);
    formData.append("phone", form.phone);
    formData.append("nationality", form.nationality);
    formData.append("program", form.program);
    formData.append("statement", form.statement);
    formData.append("txid", form.txid);
    formData.append("scholarship", selectedScholarship.name);

    if (files.passport) formData.append("passport", files.passport);
    if (files.transcript) formData.append("transcript", files.transcript);
    if (files.resume) formData.append("resume", files.resume);

    try {
      await emailjs.sendForm(
        CONFIG.emailJS.serviceID,
        CONFIG.emailJS.templateID,
        formData,
        CONFIG.emailJS.userID
      );
      setToast(`Documents sent to ${CONFIG.adminEmail}`);
      onPaidAndSubmitted?.({ form, files, scholarship: selectedScholarship, paidUSD: CONFIG.applicationFeeUSD, crypto: currentGateway });
    } catch (err) {
      console.error(err);
      setToast("Failed to send documents. Try again.");
    }
  };

  const handleMarkPaid = async () => {
    if (!formValid) { setToast("Complete all required fields including TXID."); return; }
    setLoading(true);
    setTimeout(async () => { setLoading(false); await sendEmail(); }, 900);
  };

  return (
    <div className="space-y-5">
      <Input label="First Name" name="firstName" value={form.firstName} onChange={onChange} required />
      <Input label="Last Name" name="lastName" value={form.lastName} onChange={onChange} required />
      <Input label="Email" name="email" value={form.email} onChange={onChange} required />
      <Input label="Phone" name="phone" value={form.phone} onChange={onChange} />
      <Input label="Nationality" name="nationality" value={form.nationality} onChange={onChange} />
      <Input label="Program Applied For" name="program" value={form.program} onChange={onChange} />
      <Input label="Statement" name="statement" value={form.statement} onChange={onChange} />
      <FileInput label="Passport Copy" onFile={(f) => handleFile("passport", f)} />
      <FileInput label="Transcript" onFile={(f) => handleFile("transcript", f)} />
      <FileInput label="Resume" onFile={(f) => handleFile("resume", f)} />

      <div className="rounded-xl border p-4">
        <h4 className="font-semibold mb-2">Application Fee</h4>
        <p className="text-neutral-700 mb-2">Send exactly <b>{usd(CONFIG.applicationFeeUSD)}</b> via the following wallets:</p>
        {CONFIG.cryptoGateways.map((g) => (
          <div key={g.code} className="mb-3">
            <p className="font-medium">{g.name}</p>
            <div className="flex items-center gap-2 p-3 bg-neutral-50 rounded-lg border">
              <code className="text-xs break-all">{g.demoAddress}</code>
              <button className="ml-auto text-sm underline" onClick={() => copyToClipboard(g.demoAddress)}>Copy</button>
            </div>
          </div>
        ))}
        <Input label="Transaction ID (TXID)" name="txid" value={form.txid} onChange={onChange} required />
      </div>

      <button onClick={handleMarkPaid} disabled={!formValid || loading} className="bg-red-700 text-white px-4 py-2 rounded-lg hover:bg-red-800">
        {loading ? "Processing..." : "Submit & Send"}
      </button>

      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}

export default function App() {
  const [selectedScholarship] = useState({ id: "intl-excellence", name: "International Excellence Scholarship" });
  return (
    <div style={{ background: `linear-gradient(180deg, ${CONFIG.brand.darkRed}, ${CONFIG.brand.red})` }} className="min-h-screen p-6">
      <h1 className="text-3xl text-white mb-6">{CONFIG.siteTitle}</h1>
      <ApplicationForm selectedScholarship={selectedScholarship} onPaidAndSubmitted={(data) => console.log("Submitted:", data)} />
    </div>
  );
}
