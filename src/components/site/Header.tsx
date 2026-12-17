import React from "react";
// Components
import Icon from "./Icon";
import PageLink from "./PageLink";
// Context
import { useSite } from "../../contexts/SiteContext";
// Data
import { LINKS } from "../../data/site";
// Lib
import { sectionOf, titleOf } from "../../lib/routes";

const CONTACTS = [
  {
    name: "Email Yudish",
    href: LINKS.email,
    icon: "M3 6h18v13H3zM3 6l9 7 9-7",
  },
  {
    name: "Yudish on GitHub",
    href: LINKS.github,
    icon: "M9 21v-3.5c-4 1-5-2-6.5-2.5M15 21v-4c0-1-.3-1.8-.9-2.3 3-.4 5.9-1.6 5.9-6.3 0-1.4-.5-2.5-1.3-3.4.2-.8.2-2-.3-3 0 0-1.3-.2-3.7 1.3a12 12 0 0 0-6.4 0C5.9 1.8 4.6 2 4.6 2c-.5 1-.5 2.2-.3 3C3.5 5.9 3 7 3 8.4c0 4.7 2.9 5.9 5.9 6.3-.6.5-.9 1.3-.9 2.3",
  },
  {
    name: "Yudish on LinkedIn",
    href: LINKS.linkedin,
    icon: "M5 10v9M5 5v.1M11 19v-9M11 13.5c0-4.5 8-4.8 8 0V19",
  },
];

// Stays in place on a wide screen. On a phone it is at the top of every page.
const Header = ({ page }: { page: string }) => (
  <header
    className="absolute inset-x-0 top-0 z-[90] flex flex-wrap items-center justify-between gap-x-[28px] py-[12px]"
    style={{ paddingInline: useSite().layout.side }}
  >
    <PageLink to="home" className="text-link font-extrabold">
      Yudish Juwaheer
    </PageLink>

    <nav
      aria-label="Pages"
      className="order-2 flex flex-[1_0_100%] gap-[clamp(10px,calc(30vw-84px),24px)] wide:order-none wide:flex-initial wide:gap-[30px]"
    >
      {["home", "projects", "about"].map((id) => {
        const here = sectionOf(page) === id;
        return (
          <PageLink
            key={id}
            to={id}
            aria-current={here ? "page" : undefined}
            className="text-link"
          >
            {titleOf(id)}
            <span aria-hidden="true" className={here ? "" : "opacity-0"}>
              .
            </span>
          </PageLink>
        );
      })}
      <a
        href={LINKS.resume}
        target="_blank"
        rel="noopener noreferrer"
        className="text-link"
      >
        Resume
      </a>
    </nav>

    <div className="order-1 -mr-[12px] flex">
      {CONTACTS.map(({ name, href, icon }) => (
        <a
          key={name}
          href={href}
          aria-label={name}
          target={href.startsWith("mailto:") ? undefined : "_blank"}
          rel="noopener noreferrer"
          className="flex h-[46px] w-[40px] items-center justify-center wide:w-[46px]"
        >
          <Icon path={icon} className="h-[23px] w-[23px]" />
        </a>
      ))}
    </div>
  </header>
);

export default Header;
