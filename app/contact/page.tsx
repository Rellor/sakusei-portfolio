import type { Metadata } from "next";
import Button from "../src/components/UI/button";
import Section from "../src/components/UI/section";
import { getContactSettings } from "@/sanity/lib/queries";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Neem contact op met Sakusei Studio. Plan een vrijblijvend gesprek en ontdek wat wij voor uw merk kunnen betekenen.",
};

export default async function Contact() {
  const settings = await getContactSettings();

  return (
    <div>
      <div>
        <div
          className="md:px-18 px-4 md:py-40 py-28 pt-40 relative bg-gradient-hero-small bg-black"
          id="hero"
        >
          <div className="max-w-6xl mx-auto w-full">
            <p className="text-red uppercase text-[11px] font-semibold tracking-[2px] w-fit">
              Neem contact op
            </p>

            <h1 className="max-w-4xl text-white flex flex-col">
              Laten we<span className="text-red"> praten.</span>
            </h1>
          </div>
        </div>

        <Section
          className="text-white flex-col flex gap-8"
          background="dark"
          fullWidth={false}
          noTopPadding={true}
        >
          <div className="max-w-3xl flex flex-col gap-2">
            <h3>Een verhaal te vertellen?</h3>
            <p className="text-white/55 max-w-xl">
              Wij luisteren graag. Of u nu een idee heeft of nog niet weet waar
              te beginnen — een gesprek kost niets en brengt altijd iets op.
            </p>
          </div>

          <ul className="flex flex-col gap-6 max-w-xl">
            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                E-mail
              </span>
              <a
                className="hover:text-red transition-all duration-300 w-fit"
                href={`mailto:${settings.email}`}
              >
                {settings.email}
              </a>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                Locatie
              </span>
              <a
                className="hover:text-red transition-all duration-300 w-fit"
                href={settings.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {settings.location}
              </a>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                Responstijd
              </span>
              <p>{settings.responseTime}</p>
            </li>

            <li className="flex flex-col gap-1 border-b border-white/15 pb-4">
              <span className="text-red uppercase font-semibold text-[10px] tracking-[2px] w-fit">
                Sociale media
              </span>
              <div>
                <a
                  className="hover:text-red transition-all duration-300 w-fit"
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
                <span className="mx-2">|</span>
                <a
                  className="hover:text-red transition-all duration-300 w-fit"
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram
                </a>
              </div>
            </li>
          </ul>
          <Button
            text="Plan een gesprek"
            type="button"
            href={settings.bookingUrl}
            color="light"
            className="max-md:w-full max-md:justify-center"
          />
        </Section>
      </div>
    </div>
  );
}
