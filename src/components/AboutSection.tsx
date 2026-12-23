"use client";

import Link from "next/link";
import { ArrowUpRight, LifeBuoy, Mail } from "lucide-react";
import { ADVISORS, CONTACT_EMAIL, SITE_TAGLINE, SOCIALS, TEAM } from "@/lib/site";
import { Avatar, Card } from "./ui";

export function AboutSection() {
  return (
    <section id="about" className="mt-24 scroll-mt-24">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight lg:text-4xl">About the team</h2>
          <p className="mt-1 text-muted">
            {SITE_TAGLINE} Built by four UMass Amherst CS majors.
          </p>
        </div>
        <span className="text-xs text-muted">{ADVISORS}</span>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {TEAM.map((member) => (
          <Card key={member.name} className="flex items-center gap-3.5 lg:p-5">
            <Avatar name={member.name} size={42} />
            <div className="min-w-0">
              <div className="font-semibold text-white">{member.name}</div>
              <div className="text-xs font-medium text-lime">{member.role}</div>
              <div className="truncate text-xs text-muted">{member.note}</div>
            </div>
          </Card>
        ))}
      </div>

      {/* Contact & socials — real links when env vars set, clean "Soon" states otherwise */}
      <Card className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/support"
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-[#d6f86d]"
          >
            <LifeBuoy size={15} /> Contact &amp; support
          </Link>

          {CONTACT_EMAIL ? (
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-raised px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-line"
            >
              <Mail size={14} className="text-lime" /> {CONTACT_EMAIL}
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-sm text-muted">
              <Mail size={14} /> Team email · soon
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SOCIALS.map((s) =>
            s.url ? (
              <a
                key={s.key}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-raised px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-line"
              >
                {s.label} <ArrowUpRight size={12} />
              </a>
            ) : (
              <span
                key={s.key}
                className="inline-flex items-center gap-1.5 rounded-full border border-line/80 px-3.5 py-1.5 text-xs text-muted"
              >
                {s.label} <span className="rounded bg-raised px-1.5 py-0.5 text-[10px] text-white/60">Soon</span>
              </span>
            ),
          )}
        </div>
      </Card>
    </section>
  );
}
