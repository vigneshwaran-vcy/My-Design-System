import {
  Children,
  forwardRef,
  useId,
  useState,
  type AnchorHTMLAttributes,
  type KeyboardEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import { safeHref } from '../../utils/safeHref';
import { Icon } from '../Icon';
import '../Input/Input.css';
import './Citation.css';

export type CitationSize = 'sm' | 'md';
export type SourceListVariant = 'grid' | 'list';

/** Host name of a URL without "www.", for the source line. */
export function sourceHost(href: string | undefined): string | undefined {
  if (!href) return undefined;
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

/* ---------- Citation: the inline [1] ---------- */

export interface CitationProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  /** The reference number shown in the text. */
  index: number;
  /** Source title; part of the accessible name ("Source 1: Title") and shown in the hover tip. */
  title: string;
  /** Where the source lives. Without `href` the citation points at `#targetId` (a SourceCard on the page). */
  href?: string;
  /** id of the matching SourceCard; clicking scrolls to and focuses it. */
  targetId?: string;
  /** Publisher or domain for the tip; defaults to the host of `href`. */
  source?: string;
  /** Show a tooltip with the title and source on hover and focus. */
  showTip?: boolean;
}

/**
 * An inline numbered reference in an AI answer. It links to the source (opening in a new tab) or to its SourceCard
 * further down. Its name reads "Source 1: Title", so it makes sense out of context.
 */
export const Citation = forwardRef<HTMLAnchorElement, CitationProps>(function Citation(
  { index, title, href, targetId, source, showTip = true, className, onClick, onKeyDown, onFocus, onBlur, ...rest },
  ref,
) {
  const external = safeHref(href);
  const link = external ?? (targetId ? `#${targetId}` : undefined);
  const host = source ?? sourceHost(external);

  const tipId = `ds-citation-tip-${useId()}`;
  const [tipOpen, setTipOpen] = useState(false);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || external || !targetId) return;
    const target = document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView?.({ block: 'nearest' });
    target.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    onKeyDown?.(event);
    // 1.4.13: the tip can be dismissed without moving focus.
    if (event.key === 'Escape' && tipOpen) {
      event.stopPropagation();
      setTipOpen(false);
    }
  };

  /*
   * The tip is built from spans only, so a citation is valid inside a <p>. It opens on hover and focus, stays open
   * while hovered (it sits inside the wrapper), and closes on Escape, blur or leaving.
   */
  return (
    <span
      className="ds-citation-wrap"
      onMouseEnter={showTip ? () => setTipOpen(true) : undefined}
      onMouseLeave={showTip ? () => setTipOpen(false) : undefined}
    >
      <a
        ref={ref}
        href={link}
        className={cx('ds-citation', className)}
        aria-label={`Source ${index}: ${title}${external ? ' (opens in a new tab)' : ''}`}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onFocus={(event) => {
          onFocus?.(event);
          if (showTip) setTipOpen(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          setTipOpen(false);
        }}
        {...rest}
      >
        {index}
      </a>
      {showTip && tipOpen && (
        // The link's name already holds the title, so the tip is not announced again (aria-hidden).
        <span id={tipId} className="ds-citation__tip" aria-hidden="true">
          <span className="ds-citation__tip-title">{title}</span>
          {host && (
            <span className="ds-citation__tip-source">
              <Icon name="global" size="xs" />
              {host}
            </span>
          )}
        </span>
      )}
    </span>
  );
});

/* ---------- SourceCard ---------- */

export interface SourceCardProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  /** Matches the inline Citation number. */
  index?: number;
  title: string;
  href?: string;
  /** Publisher or domain; defaults to the host of `href`. */
  source?: string;
  /** A short excerpt. Clamped to two lines. */
  snippet?: ReactNode;
  /** A site icon (an `<img alt="">`); defaults to a globe. */
  icon?: ReactNode;
  size?: CitationSize;
}

/** A source used in an answer: number, title, site and an optional excerpt. Opens the source in a new tab. */
export const SourceCard = forwardRef<HTMLAnchorElement, SourceCardProps>(function SourceCard(
  { index, title, href, source, snippet, icon, size = 'md', className, ...rest },
  ref,
) {
  const url = safeHref(href);
  const host = source ?? sourceHost(url);
  return (
    <a
      ref={ref}
      href={url}
      // Focusable even without a link so an inline Citation can move focus here.
      tabIndex={url ? undefined : -1}
      target={url ? '_blank' : undefined}
      rel={url ? 'noopener noreferrer' : undefined}
      className={cx('ds-citation-source', `ds-citation-source--${size}`, className)}
      {...rest}
    >
      <span className="ds-citation-source__top">
        {index !== undefined && (
          <span className="ds-citation-source__index">
            <span className="ds-visually-hidden">Source </span>
            {index}
          </span>
        )}
        <span className="ds-citation-source__site">
          <span className="ds-citation-source__icon" aria-hidden="true">
            {icon ?? <Icon name="global" size="xs" />}
          </span>
          {host && <span className="ds-citation-source__host">{host}</span>}
        </span>
        {url && <Icon name="arrow-right-up" size="xs" className="ds-citation-source__external" />}
      </span>
      <span className="ds-citation-source__title">{title}</span>
      {snippet && size === 'md' && <span className="ds-citation-source__snippet">{snippet}</span>}
      {url && <span className="ds-visually-hidden"> (opens in a new tab)</span>}
    </a>
  );
});

/* ---------- SourceList ---------- */

export interface SourceListProps extends HTMLAttributes<HTMLDivElement> {
  /** Heading text and the list's name. */
  label?: string;
  /** Show the label as a small heading above the cards. */
  showLabel?: boolean;
  /** grid: cards side by side · list: one per row. */
  variant?: SourceListVariant;
  /** SourceCards. */
  children?: ReactNode;
}

/** The sources under an answer, as a labelled list of SourceCards. */
export const SourceList = forwardRef<HTMLDivElement, SourceListProps>(function SourceList(
  { label = 'Sources', showLabel = true, variant = 'grid', className, children, ...rest },
  ref,
) {
  const items = Children.toArray(children);
  return (
    <div ref={ref} className={cx('ds-citation-sources', `ds-citation-sources--${variant}`, className)} {...rest}>
      {showLabel && (
        <p className="ds-citation-sources__label" aria-hidden="true">
          <Icon name="link" size="xs" />
          {label}
        </p>
      )}
      <ul className="ds-citation-sources__list" role="list" aria-label={label}>
        {items.map((child, i) => (
          <li key={(child as { key?: string }).key ?? i} className="ds-citation-sources__item">
            {child}
          </li>
        ))}
      </ul>
    </div>
  );
});
