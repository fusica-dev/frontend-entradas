import { useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import EventDetails from "./components/EventDetails";
import TicketBuilder from "./components/TicketBuilder";
import PaymentView from "./components/PaymentView";
import SuccessView from "./components/SuccessView";
import type { BingoAssignment, DocumentType, GuestTicket, TicketType, UtecTicket } from "./types";

const makeId = () => `UTEC-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

export default function App() {
  const showThankYouPage = import.meta.env.VITE_SHOW_THANK_YOU_PAGE === "true";

  if (showThankYouPage) return <ThankYouPage />;

  return <TicketingApp />;
}

function ThankYouPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 via-white to-cyan-100 px-5 py-12">
      <section
        aria-labelledby="thank-you-title"
        className="w-full max-w-2xl rounded-3xl border border-sky-100 bg-white px-6 py-12 text-center shadow-xl shadow-sky-900/10 sm:px-12 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-7 grid h-20 w-20 place-items-center rounded-full bg-sky-100 text-sky-800"
        >
          <svg
            className="h-10 w-10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 7v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7" />
            <path d="M3 7h18l-2-4H5L3 7Z" />
            <path d="m9 13 2 2 4-4" />
          </svg>
        </div>
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-sky-700">
          Festival de la Música UTEC 2026
        </p>
        <h1
          id="thank-you-title"
          className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl"
        >
          ¡Gracias por tu contribución!
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-8 text-slate-600">
          El proceso de compra de entradas en línea ha finalizado. Gracias por
          ser parte y apoyar este festival.
        </p>
        <div className="mt-9 rounded-2xl bg-sky-50 px-5 py-5 text-left sm:px-7">
          <p className="font-bold text-sky-950">
            ¿Eres parte de la comunidad UTEC?
          </p>
          <p className="mt-2 leading-7 text-sky-900">
            Aún puedes adquirir tus entradas <strong>en puerta</strong>, en el
            auditorio.
          </p>
        </div>
      </section>
    </main>
  );
}

function TicketingApp() {
  const [utecTickets, setUtecTickets] = useState<UtecTicket[]>([]);
  const [guestTickets, setGuestTickets] = useState<GuestTicket[]>([]);
  const [bingoAssignments, setBingoAssignments] = useState<BingoAssignment[]>([]);
  const [view, setView] = useState<"builder" | "payment" | "success">("builder");
  const [orderId, setOrderId] = useState("");

  const bingoQty = bingoAssignments.reduce((sum, assignment) => sum + assignment.quantity, 0);

  const total =
    utecTickets.length * 3 +
    guestTickets.length * 5 +
    bingoQty * 2;

  const addTicket = (type: TicketType) => {
    if (type === "utec") {
      setUtecTickets((items) => [...items, { id: crypto.randomUUID(), name: "" }]);
    } else {
      setGuestTickets((items) => [
        ...items,
        {
          id: crypto.randomUUID(),
          name: "",
          documentType: "DNI",
          documentNumber: "",
          licensePlate: "",
        },
      ]);
    }
  };

  const removeTicket = (type: TicketType, id: string) => {
    if (type === "utec") setUtecTickets((items) => items.filter((item) => item.id !== id));
    else setGuestTickets((items) => items.filter((item) => item.id !== id));
  };

  const updateTicket = (
    type: TicketType,
    id: string,
    field: "name" | "documentType" | "documentNumber" | "licensePlate",
    value: string,
  ) => {
    if (type === "utec") {
      setUtecTickets((items: UtecTicket[]) =>
        items.map((item) => (
          item.id === id && field === "name" ? { ...item, name: value } : item
        )),
      );
      return;
    }
    setGuestTickets((items: GuestTicket[]) =>
      items.map((item) => {
        if (item.id !== id) return item;
        if (field === "name") return { ...item, name: value };
        if (field === "documentNumber") return { ...item, documentNumber: value };
        if (field === "licensePlate") return { ...item, licensePlate: value };
        return { ...item, documentType: value as DocumentType };
      }),
    );
  };

  const validateBuilder = () => {
    if (total === 0) return "Agrega al menos un producto para continuar.";
    if (utecTickets.some((ticket) => !ticket.name.trim())) {
      return "Completa el nombre de todas las entradas UTEC.";
    }
    if (guestTickets.some((ticket) =>
      !ticket.name.trim() || !ticket.documentNumber.trim())) {
      return "Completa nombre y documento de todas las entradas externas.";
    }
    if (bingoQty > 0) {
      if (bingoAssignments.some((assignment) =>
        !assignment.name.trim() || assignment.quantity < 1)) {
        return "Completa el nombre y la cantidad de cartillas para cada responsable.";
      }
    }
    return "";
  };

  const handleContinue = () => {
    const error = validateBuilder();
    if (error) {
      window.alert(error);
      return;
    }
    setView("payment");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSuccess = (submittedOrderId: string) => {
    setOrderId(submittedOrderId || makeId());
    setView("success");
  };

  const handleBackToBuilder = () => {
    setView("builder");
    window.requestAnimationFrame(() => {
      document.querySelector("#comprar")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <div className="min-h-screen">
      {view === "builder" && <Header />}
      {view === "builder" && (
        <main>
          <Hero />
          <EventDetails />
          <TicketBuilder
            utecTickets={utecTickets}
            guestTickets={guestTickets}
            bingoQty={bingoQty}
            bingoAssignments={bingoAssignments}
            total={total}
            onAddTicket={addTicket}
            onRemoveTicket={removeTicket}
            onUpdateTicket={updateTicket}
            onSetBingoAssignments={setBingoAssignments}
            onContinue={handleContinue}
          />
        </main>
      )}
      {view === "payment" && (
        <PaymentView
          utecTickets={utecTickets}
          guestTickets={guestTickets}
          bingoQty={bingoQty}
          bingoAssignments={bingoAssignments}
          total={total}
          onBack={handleBackToBuilder}
          onSuccess={handleSuccess}
        />
      )}
      {view === "success" && <SuccessView orderId={orderId} />}
    </div>
  );
}
