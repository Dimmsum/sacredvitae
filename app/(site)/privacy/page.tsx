import { PageHead, Reveal } from "@/components/ui";
import { noOrphan } from "@/lib/format";
import { contact } from "@/lib/content";

export const metadata = { title: "Privacy" };

export default function Privacy() {
  const parts = [
    ["What we collect", "Your name, email, phone number and any guest name you give when you save a spot, and anything you send us through the contact form."],
    ["Why we collect it", "To hold your spot, tell you about changes and reply to your messages."],
    ["Who sees it", "Sacred Vitae and the services that run this website and send its emails. We do not sell your details."],
    ["How long we keep it", "Only as long as we need it to run the event, then we delete it. The exact period is still to be set."],
    ["Your choices", `Ask to see, correct or delete your details at any time. ${contact.email ? `Write to ${contact.email}.` : "Write to us through the contact form on the About page."}`],
  ];
  return (
    <div className="wrap section narrow">
      <PageHead eyebrow="Privacy" title="Your details," accent="handled with care." lede="Draft wording. It needs to be checked before launch." />
      {parts.map(([h, t], i) => <Reveal key={h} i={i} className="stack"><h2 className="h3">{h}</h2><p className="body">{noOrphan(t)}</p></Reveal>)}
    </div>
  );
}
