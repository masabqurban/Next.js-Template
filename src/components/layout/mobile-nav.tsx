"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

import type { NavItem } from "@/config/navigation";

import { NavLinks } from "./nav-links";

const MENU_ID = "mobile-menu";

/**
 * Built on the native Popover API for top-layer placement, Escape-to-close
 * and light-dismiss, while syncing `aria-expanded` and focus via `toggle`.
 */
export function MobileNav({ items }: { items: NavItem[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const closingForNavigationRef = useRef(false);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;

    function handleToggle(event: ToggleEvent) {
      const opening = event.newState === "open";
      setIsOpen(opening);

      if (opening) {
        closeButtonRef.current?.focus();
        return;
      }

      const wasNavigating = closingForNavigationRef.current;
      closingForNavigationRef.current = false;

      if (
        !wasNavigating &&
        (menu?.contains(document.activeElement) ||
          document.activeElement === document.body)
      ) {
        triggerRef.current?.focus();
      }
    }

    menu.addEventListener("toggle", handleToggle);
    return () => {
      menu.removeEventListener("toggle", handleToggle);
    };
  }, []);

  return (
    <div className="md:hidden">
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={MENU_ID}
        aria-controls={MENU_ID}
        aria-expanded={isOpen}
        className="inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-foreground"
      >
        <Menu aria-hidden className="size-5" />
        <span className="sr-only">Open menu</span>
      </button>

      <div
        ref={menuRef}
        id={MENU_ID}
        popover="auto"
        className="inset-x-0 top-0 m-0 w-full border-b border-border bg-background p-4 shadow-card backdrop:bg-black/30"
      >
        <div className="flex justify-end">
          <button
            ref={closeButtonRef}
            type="button"
            popoverTarget={MENU_ID}
            popoverTargetAction="hide"
            className="inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-foreground"
          >
            <X aria-hidden className="size-5" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <nav aria-label="Mobile">
          <NavLinks
            items={items}
            className="flex flex-col gap-1"
            linkClassName="block px-3 py-3 text-base"
            onNavigate={() => {
              if (menuRef.current?.matches(":popover-open")) {
                closingForNavigationRef.current = true;
                menuRef.current.hidePopover();
              }
            }}
          />
        </nav>
      </div>
    </div>
  );
}
