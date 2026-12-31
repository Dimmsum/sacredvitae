import { PageHead, Reveal } from "@/components/ui";
import { noOrphan } from "@/lib/format";
import { getSite } from "@/lib/server/queries";

export const metadata = { title: "Privacy" };

export default async function Privacy() {
  const site = await getSite();
  const parts = [
    ["What we collect", site.privacy],
    ["Why we collect it", "To hold your spot, tell you about changes and reply to your messages."],
    ["Who sees it", "Sacred Vitae and the services that run this website and send its emails. We do not sell your details."],
    ["How long we keep it", "Only as long as we need it to run the event, then we delete it. The exact period is still to be set."],
    ["Your choices", `Ask to see, correct or delete your details at any time. Write to ${site.email}.`],
  ];
  return (
    <div className="wrap section narrow">
      <PageHead eyebrow="Privacy" title="Your details," accent="handled with care." lede="Draft wording. It needs to be checked before launch." />
      {parts.map(([h, t], i) => <Reveal key={h} i={i} className="stack"><h2 className="h3">{h}</h2><p className="body">{noOrphan(t)}</p></Reveal>)}
    </div>
  );
}
