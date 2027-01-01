import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { Icon } from "@/components/Icon";
import { Photo, Reveal } from "@/components/ui";
import { contact, founder } from "@/lib/content";
import "./about.css";

export const metadata = { title: "About" };

export default function About() {
  const details = [contact.email, contact.phone, contact.instagram && `Instagram ${contact.instagram}`, "Kingston, Jamaica"].filter(Boolean).join("\n");
  return (
    <>
      <div className="about">
        <section className="ab-row ab-end">
          <div className="ab-in hero-in">
            <h1>Hi, I’m Kyra <em>Amber Stephenson,</em></h1>
            <p>a 21-year-old Pilates instructor, a lover of all things health, wellness and beauty, and the founder of SacredVitae.</p>
          </div>
          <div className="zoom"><Photo src="/photos/about-portrait.jpg" alt={`${founder} smiling with her head tilted, holding a Pilates ring`} className="ab-portrait" /></div>
        </section>

        <section className="ab-row">
          <h2>Where it began</h2>
          <Reveal className="ab-col">
            <p>Growing up in Kingston, Jamaica, I learned the value of wellness by watching my father. He invested deeply in his own health and constantly encouraged his family and loved ones to invest in their longevity too.</p>
            <p>Still, as the years went on, my own health became more of an afterthought. It wasn’t until I was 17 that I picked up my first weight in our home gym. Like many people, I started with YouTube workouts and “abs in 10 days” challenges.</p>
            <p>I quickly discovered that I had no core strength, but I also discovered something much bigger: mental clarity, physical strength, and a genuine love and excitement for wellness.</p>
          </Reveal>
        </section>

        <section className="ab-row">
          <h2>Finding Pilates</h2>
          <Reveal className="ab-col">
            <p>My love for Pilates blossomed in that same little gym. I was curious about how it differed from other types of movement, and I soon understood, through both its function and how it made my mind and body feel.</p>
          </Reveal>
        </section>

        <Reveal className="ab-row ab-end">
          <div className="ab-in">
            <h2>It changed <em>my life.</em></h2>
            <p>Pilates taught me intentionality, focus and how to relax the parts of my body that tend to tense automatically.</p>
          </div>
          <div className="zoom"><Photo src="/photos/about-mat.jpg" alt={`${founder} on a black mat, lifting one leg behind her`} className="ab-mat" /></div>
        </Reveal>

        <section className="ab-row">
          <h2>Why I started SacredVitae</h2>
          <Reveal className="ab-col">
            <p>When I returned to high school after the pandemic, I couldn’t stop talking about the importance of caring for your health. I became an advocate among my friends and loved ones, and eventually decided to share that passion with Jamaica and beyond.</p>
            <p>But several people told me Pilates simply didn’t feel like it was “for them” because of who they saw doing it online. That is exactly why I became an instructor and created SacredVitae: to make Pilates welcoming to people from every walk of life.</p>
            <p>Showing up for your health is your birthright, and you are entitled to take up space in every area of life you desire.</p>
          </Reveal>
        </section>

        <section className="ab-row">
          <h2>A community for everyone</h2>
          <div className="zoom ab-group"><Photo src="/photos/friends.jpg" alt="A large group resting on their mats at a rooftop class" /></div>
          <Reveal className="ab-col">
            <p>What began as a passion project has become so much more. SacredVitae is a community for everyone, no matter colour, class or creed, who believes that showing up for yourself allows you to care for others the way you ought to.</p>
            <p>It’s for those who want to build routines that help them become the person they’ve always imagined, alongside others with similar goals.</p>
            <p>It’s about living instead of simply existing, cherishing every moment you’ve been blessed with and making the most of it.</p>
            <p>Thank you for being here. There’s so much more to come, and I’m so excited to see you grow.</p>
          </Reveal>
        </section>

        <section className="ab-row ab-sign">
          <Reveal className="ab-col">
            <p>With love,<span className="sig">{founder}</span></p>
            <Link className="btn" href="/events">Come move with me <Icon name="arrow" /></Link>
          </Reveal>
        </section>
      </div>
      <section id="contact" className="about sand ab-contact">
        <div className="ab-row">
          <Reveal className="ab-in">
            <h2>Say hello</h2>
            <p>Questions, collaborations or a venue to share? Write&nbsp;to&nbsp;us.</p>
            <p className="details">{details}</p>
          </Reveal>
          <Reveal className="ab-col ab-form" i={1}><ContactForm /></Reveal>
        </div>
      </section>
    </>
  );
}
