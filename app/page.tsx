"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function RegistrationForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [maxStep, setMaxStep] = useState(1);
  
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stepParam = searchParams.get("step");
  const currentStep = stepParam ? parseInt(stepParam) : 1;

  useEffect(() => {
    if (!mounted) return;
    validateStepAccess(currentStep);
  
  }, [currentStep, mounted]);

  const validateStepAccess = (step: number) => {
    setErrorMsg("");
    if (step === 2 && !name.trim()) {
      setErrorMsg("Molimo unesite ime i prezime");
      router.push("/?step=1");
    } else if (step === 3 && (!name.trim() || !email.trim() || !email.includes("@"))) {
      setErrorMsg("Morate ispravno popuniti prethodne korake da biste prešli na korak 3.");
      if (!name.trim()) {
        router.push("/?step=1");
      } else {
        router.push("/?step=2");
      }
    } else if (step === 4 && (!name.trim() || !email.trim() || !email.includes("@") || !accepted)) {
      setErrorMsg("Morate popuniti sve korake i prihvatiti uslove.");
      router.push("/?step=3");
    }
  };

  const handleNextStep = (nextStep: number) => {
    if (currentStep === 1 && !name.trim()) {
      setErrorMsg("Molimo unesite ime i prezime.");
      return;
    }
    if (currentStep === 2) {
      if (!email.trim()) {
        setErrorMsg("Email adresa nije u odgovarajucem formatu!.");
        return;
      }
      if (!email.includes("@")) {
        setErrorMsg("Unesite ispravnu email adresu (mora sadržati @).");
        return;
      }
    }
    if (currentStep === 3 && !accepted) {
      setErrorMsg("Morate prihvatiti uslove registracije.");
      return;
    }
    setErrorMsg("");
    setMaxStep(prev => Math.max(prev, nextStep));
    router.push(`/?step=${nextStep}`);
  };

  const handleLinkClick = (e: React.MouseEvent, targetStep: number) => {
    e.preventDefault();
    if (targetStep > maxStep) {
      setErrorMsg("Morate prvo sačuvati podatke na dugme submit.");
      return;
    }
    if (targetStep > currentStep) {
      if (targetStep >= 2 && !name.trim()) {
        setErrorMsg("Morate uneti ime i prezime da biste prešli na sledeći korak.");
        return;
      }
      if (targetStep >= 3) {
        if (!email.trim()) {
          setErrorMsg("Morate uneti email da biste prešli na sledeći korak.");
          return;
        }
        if (!email.includes("@")) {
          setErrorMsg("Unesite ispravnu email adresu (mora sadržati @).");
          return;
        }
      }
      if (targetStep === 4 && !accepted) {
        setErrorMsg("Morate prihvatiti uslove registracije da biste završili.");
        return;
      }
    }
    setErrorMsg("");
    router.push(`/?step=${targetStep}`);
  };

  const restart = (e: React.MouseEvent) => {
    e.preventDefault();
    setName("");
    setEmail("");
    setAccepted(false);
    setErrorMsg("");
    setMaxStep(1);
    router.push("/?step=1");
  };

  if (!mounted) return null;

  if (currentStep === 4) {
    return (
      <div style={{ fontFamily: "serif", margin: "20px", color: "black" }}>
        <h2><strong>Registracija - uspešna</strong></h2>
        <p style={{ marginTop: "20px", marginBottom: "20px" }}>Hvala!</p>
        <a href="#" onClick={restart} style={{ color: "blue", textDecoration: "underline" }}>Nova registracija</a>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "serif", margin: "20px", fontSize: "16px", color: "black" }}>
      <h2><strong>Registracija - korak {currentStep}</strong></h2>
      
      {errorMsg && (
        <p style={{ color: "red", fontWeight: "bold" }}>{errorMsg}</p>
      )}

      <form onSubmit={(e) => {
        e.preventDefault();
        handleNextStep(currentStep + 1);
      }}>
        <div style={{ marginTop: "20px", marginBottom: "20px" }}>
          {currentStep === 1 && (
            <div>
              <label>
                Ime i prezime:{" "}
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ border: "1px solid #767676", marginLeft: "5px" }}
                />
              </label>
            </div>
          )}

          {currentStep === 2 && (
            <div>
              <p style={{ margin: 0 }}>Ime i prezime: <strong>{name}</strong></p>
              <label>
                Email:{" "}
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ border: "1px solid #767676", marginLeft: "5px" }}
                />
              </label>
            </div>
          )}

          {currentStep === 3 && (
            <div>
              <p style={{ margin: 0 }}>Ime i prezime: <strong>{name}</strong></p>
              <p style={{ margin: 0 }}>Email: <strong>{email}</strong></p>
              <br />
              <label>
                Prihvatam uslove registracije:{" "}
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                />
              </label>
            </div>
          )}
        </div>

        <button
          type="submit"
          style={{
            border: "1px solid #767676",
            background: "#efefef",
            padding: "1px 6px",
            marginBottom: "20px"
          }}
        >
          submit
        </button>
      </form>

      <div>
        <a href="#" onClick={(e) => handleLinkClick(e, 1)} style={{ color: "blue", textDecoration: "underline" }}>Korak 1</a> |{" "}
        <a href="#" onClick={(e) => handleLinkClick(e, 2)} style={{ color: "blue", textDecoration: "underline" }}>Korak 2</a> |{" "}
        <a href="#" onClick={(e) => handleLinkClick(e, 3)} style={{ color: "blue", textDecoration: "underline" }}>Korak 3</a> |{" "}
        <a href="#" onClick={restart} style={{ color: "blue", textDecoration: "underline" }}>Kraj</a>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div>Učitavanje...</div>}>
      <RegistrationForm />
    </Suspense>
  );
}
