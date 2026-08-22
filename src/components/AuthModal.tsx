"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { LogoBadge } from "./Logo";
import { IconArrowLeft, IconClose, IconPhone } from "./Icons";

type Step = "phone" | "code" | "profile";

export default function AuthModal({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone?: () => void;
}) {
  const { signIn } = useStore();
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [name, setName] = useState("");
  const [isBusiness, setIsBusiness] = useState(true);
  const [business, setBusiness] = useState("");
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      const t = window.setTimeout(() => {
        setStep("phone");
        setPhone("");
        setCode("");
        setSent("");
        setError("");
        setName("");
        setBusiness("");
      }, 250);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  if (!open) return null;

  const digits = phone.replace(/\D/g, "");
  const phoneOk = digits.length === 10;
  const pretty = digits.length === 10 ? digits.replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3") : phone;

  function sendCode() {
    if (!phoneOk) {
      setError("Escribe los 10 dígitos de tu celular.");
      return;
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    setSent(generated);
    setCode("");
    setError("");
    setSeconds(45);
    setStep("code");
  }

  function verify() {
    if (code.length !== 6) {
      setError("El código tiene 6 dígitos.");
      return;
    }
    if (code !== sent) {
      setError("Ese código no coincide. Revísalo e intenta otra vez.");
      return;
    }
    setError("");
    setStep("profile");
  }

  function finish() {
    if (name.trim().length < 2) {
      setError("¿Cómo te llamamos?");
      return;
    }
    signIn({
      phone: pretty,
      name: name.trim(),
      business: isBusiness && business.trim() ? business.trim() : null,
    });
    onClose();
    onDone?.();
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
      <div className="aba-fade-in absolute inset-0 bg-tinta/60 backdrop-blur-[2px]" onClick={onClose} />

      <div className="aba-rise relative z-10 w-full max-w-[460px] rounded-t-2xl bg-white p-7 sm:rounded-2xl sm:p-9">
        <button onClick={onClose} className="absolute right-4 top-4 rounded-md p-1.5 text-tinta-3 transition hover:bg-papel-2" aria-label="Cerrar">
          <IconClose />
        </button>

        {step === "phone" && (
          <>
            <LogoBadge className="mb-5 h-11 w-auto" />
            <h2 className="font-display text-[26px] font-extrabold tracking-tight">Entra con tu teléfono</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-tinta-2">
              Te mandamos un código de 6 dígitos por SMS. Sin contraseñas, sin correo.
            </p>

            <label className="mt-6 block text-[12.5px] font-semibold text-tinta-2">Número de celular a 10 dígitos</label>
            <div className="mt-2 flex gap-2.5">
              <div className="flex h-[54px] w-[92px] shrink-0 items-center justify-center gap-2 rounded-md border border-linea text-[15px] font-semibold">
                <svg viewBox="0 0 21 14" className="h-3.5 w-5 rounded-[2px]">
                  <rect width="7" height="14" fill="#127C55" />
                  <rect x="7" width="7" height="14" fill="#FAFAF8" />
                  <rect x="14" width="7" height="14" fill="#E01B22" />
                </svg>
                +52
              </div>
              <input
                autoFocus
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value.replace(/[^\d\s]/g, "").slice(0, 13));
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && sendCode()}
                placeholder="639 135 1291"
                className="h-[54px] flex-1 rounded-md border-2 border-tinta px-4 text-[18px] tracking-wide outline-none"
              />
            </div>
            {error && <p className="mt-2.5 text-[13px] font-medium text-rojo">{error}</p>}

            <button
              onClick={sendCode}
              className="mt-5 h-[54px] w-full rounded-md bg-rojo font-display text-base font-bold text-white transition hover:bg-rojo-dark"
            >
              Enviarme el código
            </button>
            <p className="mt-4 text-[12.5px] leading-relaxed text-tinta-3">
              Al continuar aceptas el aviso de privacidad y recibir mensajes SMS sobre tus pedidos.
            </p>
          </>
        )}

        {step === "code" && (
          <>
            <button onClick={() => setStep("phone")} className="mb-5 flex size-9 items-center justify-center rounded-full border border-linea transition hover:bg-papel-2">
              <IconArrowLeft className="size-4" />
            </button>
            <h2 className="font-display text-[26px] font-extrabold tracking-tight">Escribe el código</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-tinta-2">
              Lo enviamos por SMS al <strong className="font-semibold text-tinta">+52 {pretty}</strong>.
            </p>

            <div className="mt-5 flex items-start gap-3 rounded-lg border border-ambar/30 bg-ambar-soft p-3.5">
              <IconPhone className="mt-0.5 size-4 shrink-0 text-ambar" />
              <p className="text-[13px] leading-relaxed text-ambar">
                <strong className="font-semibold">Modo demo:</strong> no sale ningún SMS de verdad. Tu código es{" "}
                <strong className="font-mono text-[15px] tracking-[0.2em] text-tinta">{sent}</strong>
              </p>
            </div>

            <input
              ref={codeRef}
              inputMode="numeric"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && verify()}
              placeholder="······"
              className={`mt-5 h-[62px] w-full rounded-md border-2 text-center font-display text-[30px] font-bold tracking-[0.45em] outline-none ${
                error ? "border-rojo bg-rojo-soft text-rojo-dark" : "border-tinta"
              }`}
            />
            {error && <p className="mt-2.5 text-[13px] font-medium text-rojo">{error}</p>}

            <button
              onClick={verify}
              disabled={code.length !== 6}
              className="mt-5 h-[54px] w-full rounded-md bg-tinta font-display text-base font-bold text-white transition enabled:hover:bg-rojo disabled:opacity-35"
            >
              Entrar
            </button>

            <div className="mt-4 flex items-center justify-between text-[13px]">
              <span className="text-tinta-3">
                {seconds > 0 ? (
                  <>
                    Reenviar en <strong className="font-semibold text-tinta">0:{String(seconds).padStart(2, "0")}</strong>
                  </>
                ) : (
                  <button onClick={sendCode} className="font-semibold text-rojo">
                    Reenviar código
                  </button>
                )}
              </span>
              <button onClick={() => setStep("phone")} className="font-semibold text-rojo">
                Cambiar número
              </button>
            </div>
          </>
        )}

        {step === "profile" && (
          <>
            <h2 className="font-display text-[26px] font-extrabold tracking-tight">Ya casi. ¿Cómo te llamamos?</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-tinta-2">
              Sólo lo preguntamos una vez. Después entras con el puro código.
            </p>

            <label className="mt-6 block text-[12.5px] font-semibold text-tinta-2">Tu nombre</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="Laura Martínez"
              className="mt-2 h-[52px] w-full rounded-md border border-linea px-4 text-[15.5px] outline-none focus:border-tinta"
            />

            <button
              onClick={() => setIsBusiness((v) => !v)}
              className="mt-4 flex w-full items-center justify-between rounded-md border border-linea p-4 text-left"
            >
              <span>
                <span className="block text-[15px] font-semibold">Compro para un negocio</span>
                <span className="block text-[13px] text-tinta-3">Desbloquea precios de mayoreo</span>
              </span>
              <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition ${isBusiness ? "justify-end bg-tinta" : "justify-start bg-linea"}`}>
                <span className="size-[22px] rounded-full bg-white" />
              </span>
            </button>

            {isBusiness && (
              <>
                <label className="mt-4 block text-[12.5px] font-semibold text-tinta-2">Nombre del negocio</label>
                <input
                  value={business}
                  onChange={(e) => setBusiness(e.target.value)}
                  placeholder="Lavandería La Espuma"
                  className="mt-2 h-[52px] w-full rounded-md border border-linea px-4 text-[15.5px] outline-none focus:border-tinta"
                />
              </>
            )}

            {error && <p className="mt-2.5 text-[13px] font-medium text-rojo">{error}</p>}

            <button
              onClick={finish}
              className="mt-6 h-[54px] w-full rounded-md bg-rojo font-display text-base font-bold text-white transition hover:bg-rojo-dark"
            >
              Entrar y seguir comprando
            </button>
          </>
        )}
      </div>
    </div>
  );
}
