"use client";

import { useEffect, type ComponentProps, type MouseEvent } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";

/*
 * App Router navigations never reach the browser as document navigations, so
 * the browser's own cross-document view transitions never fire for them. This
 * wraps the navigation in document.startViewTransition and holds the transition
 * open until the new route has committed, so an element carrying the same
 * view-transition-name on both pages (a tour's photograph, its title) morphs
 * from one to the other instead of the page swapping under the reader.
 */
let finishPending: (() => void) | null = null;

/** Mounted once in the layout: it is what tells a waiting transition the new page is in. */
export function ViewTransitionResolver() {
  const pathname = usePathname();
  useEffect(() => {
    finishPending?.();
    finishPending = null;
  }, [pathname]);
  return null;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/*
 * A transition the browser skips (another one started, the tab was hidden)
 * rejects its promises. That is not an error worth surfacing, so the
 * rejections are observed here rather than left unhandled.
 */
function quiet(transition: ViewTransition): ViewTransition {
  transition.ready.catch(() => undefined);
  transition.finished.catch(() => undefined);
  return transition;
}

/**
 * Runs a DOM update inside a view transition where the browser has them and
 * the reader has not asked for less motion; otherwise just runs it. Returns the
 * transition, or null when there was none, so a caller can tidy up after it.
 */
export function runViewTransition(update: () => void | Promise<void>): ViewTransition | null {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    void update();
    return null;
  }
  return quiet(document.startViewTransition(update));
}

/** A route change inside a view transition, released when the new route commits. */
function navigateWithTransition(navigate: () => void): void {
  if (typeof document.startViewTransition !== "function" || prefersReducedMotion()) {
    navigate();
    return;
  }
  const transition = document.startViewTransition(
    () =>
      new Promise<void>((resolve) => {
        const finish = () => {
          if (finishPending === finish) finishPending = null;
          resolve();
        };
        finishPending = finish;
        navigate();
        // A slow route must never freeze the page behind a held snapshot: the
        // browser gives up on its own after a few seconds, and this lets go first.
        window.setTimeout(finish, 2500);
      })
  );
  quiet(transition);
}

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/** A locale-aware link whose navigation morphs shared elements between the two pages. */
export function TransitionLink({ href, onClick, ...props }: TransitionLinkProps) {
  const router = useRouter();

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    // New tabs, downloads and the like keep the browser's own behaviour.
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    navigateWithTransition(() => router.push(href));
  }

  return <Link href={href} onClick={handleClick} {...props} />;
}
