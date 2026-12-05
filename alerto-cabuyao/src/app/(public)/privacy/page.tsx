import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Notice" };

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "What this system is",
    body: [
      "ALERTO-CABUYAO is a hazard reporting portal built as a Software Engineering 1 project at the University of Cabuyao, College of Computing Studies, for the City of Cabuyao I.H.E.L.P. Protection Pillar. It collects reports of damaged public property and community hazards and tracks them until they are repaired.",
      "It is not an emergency service. For a fire, a crime in progress, or a medical emergency, call 911.",
    ],
  },
  {
    title: "What we collect",
    body: [
      "Your account: full name, email address, and an optional mobile number. Your password is handled by the sign-in service and is not readable by the project team.",
      "Your reports: the hazard type, urgency, title, description, nearby landmark, a photo, the GPS location and its accuracy, the barangay, and the time you filed it.",
      "Your activity: reports you confirm, and the date you accepted this notice.",
    ],
  },
  {
    title: "Why we collect it",
    body: [
      "To receive your report, check it on site, send a crew, and show you the result. To prevent duplicate and abusive reports. To produce counts and averages, such as response times by barangay, for city planning.",
    ],
  },
  {
    title: "Who can see it",
    body: [
      "Anyone can see a report's title, description, hazard type, urgency, status, map location, photos, and repair notes. Reports are public on purpose, so residents can follow repairs.",
      "Your name, email, and mobile number are not shown on reports or the map. Administrators can see names and emails on the user management page. Responders cannot.",
      "Please do not put faces, vehicle plate numbers, names, or phone numbers in your photos or descriptions. Anything in a report can be seen by the public.",
    ],
  },
  {
    title: "Where it is kept",
    body: [
      "Data is stored with cloud providers: Supabase for the database, sign-in, and photo storage, and Vercel for hosting the website. Sign-in uses a session cookie. There are no advertising or tracking cookies.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "Reports stay on record so repair history and statistics stay accurate. Account details stay until the account is deleted.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "Under the Data Privacy Act of 2012 (Republic Act No. 10173), you have the right to be informed, to access and correct your personal data, to object to its processing, to ask for it to be blocked or removed, and to file a complaint with the National Privacy Commission.",
      "You can change your name and mobile number on your profile page. To ask for your account to be deleted, contact an administrator through the city office or school unit that runs this system.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold text-ink md:text-3xl">Privacy Notice</h1>
        <p className="text-sm text-muted">Last updated December 2026</p>
      </header>

      {SECTIONS.map((s) => (
        <section key={s.title} className="space-y-2">
          <h2 className="text-lg font-bold text-ink">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p} className="text-sm leading-relaxed text-slate-700">
              {p}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
