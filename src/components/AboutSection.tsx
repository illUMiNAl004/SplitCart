import Link from "next/link";
import { CONTACT_EMAIL, SOCIALS, TEAM } from "@/lib/site";
import { Avatar } from "./ui";

const link = "text-white underline underline-offset-4 transition-colors hover:text-lime";

export function AboutSection() {
  const socials = SOCIALS.filter((s) => s.url);
  return (
    <section id="about" className="mt-28 scroll-mt-24 lg:mt-36">
      <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight lg:text-5xl">We kept paying for shipping too.</h2>
          <div className="mt-5 max-w-xl space-y-4 text-lg text-muted">
            <p>
              We&apos;re four CS majors at UMass Amherst. SplitCart started as our project for COMPSCI 420 in fall 2026,
              because a $10 order shouldn&apos;t cost $16.
            </p>
            <p>
              Shipping fees hit hardest when you&apos;re on a tight budget and don&apos;t have a car. Pooling fixes that,
              and five orders in one shipment means fewer deliveries coming to campus.
            </p>
            <p>
              To use it we ask for your first name, .edu email, Venmo and the area you live in. Your phone number is
              optional.
            </p>
          </div>
        </div>

        <div>
          <ul>
            {TEAM.map((m) => (
              <li key={m.name} className="flex items-center gap-4 border-b border-line/60 py-4 first:pt-0">
                <Avatar name={m.name} size={44} />
                <div className="flex-1">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-sm text-muted">{m.note}</div>
                  {m.links && (
                    <div className="mt-1 flex gap-4 text-sm">
                      {m.links.map((l) => (
                        <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className={link}>
                          {l.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="text-sm text-muted">{m.role}</div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-muted">
            Questions? Email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
              {CONTACT_EMAIL}
            </a>
            {socials.map((s) => (
              <span key={s.key}>
                {" · "}
                <a href={s.url} target="_blank" rel="noopener noreferrer" className={link}>
                  {s.label}
                </a>
              </span>
            ))}
            . Cart gone wrong?{" "}
            <Link href="/support" className={link}>
              Get help
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
