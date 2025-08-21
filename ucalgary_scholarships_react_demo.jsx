import React, { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Upload, CheckCircle2, ChevronRight, Coins, CreditCard, ShieldCheck, Send, FileText, School, Globe } from "lucide-react";

const CONFIG = {
  client: "ucalgary",
  siteTitle: "UCalgary Scholarships",
  adminEmail: "larsafg7@gmail.com", // ایمیل شما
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
};

const usd = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-black/90 text-white px-4 py-2 rounded-2xl shadow-2xl z-50 text-sm" role="status" aria-live="polite">
      {message}
      <button onClick={onClose} className="ml-3 underline">Dismiss</button>
    </div>
  );
}

function Section({ id, title, subtitle, children, icon: Icon }) {
  return (
    <section id={id} className="max-w-6xl mx-auto px-4 py-14">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          {Icon && <Icon aria-hidden className="w-6 h-6 text-white" />}
          <h2 className="text-2xl md:text-3xl font-semibold text-white">{title}</h2>
        </div>
        {subtitle && <p className="text-white/80 mt-2 max-w-3xl">{subtitle}</p>}
      </div>
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-xl">{children}</div>
    </section>
  );
}

function Navbar({ current, onNavigate }) {
  const links = [
    { id: "home", label: "Home" },
    { id: "scholarships", label: "Scholarships" },
    { id: "guidelines", label: "Application Guidelines" },
    { id: "contact", label: "Contact" },
  ];
  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-red-900/80 border-b border-white/10">
      <nav className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl" style={{ background: CONFIG.brand.yellow }} aria-hidden />
          <span className="text-white font-semibold">{CONFIG.siteTitle}</span>
        </div>
        <ul className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <li key={l.id}>
              <button
                onClick={() => onNavigate(l.id)}
                className={`text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 rounded px-1 ${
                  current === l.id ? "text-yellow-300" : "text-white/90 hover:text-yellow-200"
                }`}
                aria-current={current === l.id ? "page" : undefined}
              >
                {l.label}
              </button>
            </li>
          ))}
        </ul>
        <button onClick={() => onNavigate("apply")} className="inline-flex items-center gap-1 text-sm font-medium bg-yellow-400 text-black px-3 py-1.5 rounded-xl hover:brightness-95 focus-visible:ring-2 focus-visible:ring-white">
          Apply Now <ChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </header>
  );
}

// Scholarships, Guidelines, Contact and other components remain mostly unchanged (omitted for brevity)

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
    // در عمل، باید EmailJS یا Nodemailer وصل شود
    console.log("Sending to admin:", CONFIG.adminEmail, { form, files, scholarship: selectedScholarship, crypto: currentGateway });
    setToast(`Documents sent to ${CONFIG.adminEmail}`);
  };

  const handleMarkPaid = async () => {
    if (!formValid) { setToast("Complete all required fields including TXID."); return; }
    setLoading(true);
    setTimeout(async () => { setLoading(false); await sendEmail(); onPaidAndSubmitted?.({ form, files, scholarship: selectedScholarship, paidUSD: CONFIG.applicationFeeUSD, crypto: currentGateway }); }, 900);
  };

  return (
    <div>
      {/* Stepper and steps 1-2 (details + docs) omitted for brevity */}
      {step === 3 && (
        <div className="space-y-5">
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
          <div className="flex justify-between">
            <Secondary onClick={() => setStep(2)}>Back</Secondary>
            <Primary onClick={handleMarkPaid} disabled={!formValid || loading}>{loading ? "Processing..." : "Submit & Send"}</Primary>
          </div>
        </div>
      )}
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState("home");
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);

  const onNavigate = (id) => { setRoute(id); if (id === "apply") setSelectedScholarship({ id: "intl-excellence", name: "International Excellence Scholarship" }); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div style={{ background: `linear-gradient(180deg, ${CONFIG.brand.darkRed}, ${CONFIG.brand.red})` }} className="min-h-screen">
      <Navbar current={route} onNavigate={onNavigate} />
      {/* Hero + Sections (scholarships, guidelines, apply, contact) remain mostly same */}
    </div>
  );
}
