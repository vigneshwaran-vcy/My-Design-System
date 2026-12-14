import { forwardRef, type AnchorHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { safeHref } from '../../utils/safeHref';
import './Card.css';

/** `plain` has no surface or edge: a row that sits in a list or a frame. */
export type CardVariant = 'elevated' | 'outlined' | 'filled' | 'ai' | 'plain';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  /** Lift on hover. Use for clickable cards; the click target itself (link/button) still needs to be inside. */
  interactive?: boolean;
  /** Semantic element. Use `section`/`article` with `aria-labelledby` when the card is a landmark. */
  as?: 'div' | 'section' | 'article' | 'form';
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { variant = 'elevated', padding = 'md', interactive = false, as: Element = 'div', className, ...rest },
  ref,
) {
  return (
    <Element
      // Union of intrinsic element refs; all are HTMLElement.
      ref={ref as never}
      className={cx(
        'ds-card',
        `ds-card--${variant}`,
        `ds-card--padding-${padding}`,
        interactive && 'ds-card--interactive',
        className,
      )}
      {...rest}
    />
  );
});

export interface CardHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  /** Leading media: an Avatar, an Icon in a tinted square, or an image. */
  media?: ReactNode;
  /** Makes the title a link to the record. The link and actions are the click targets, not the card. */
  href?: string;
  /** Extra props for the title link (target, rel, onClick…). */
  linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>;
  /** Trailing slot, e.g. a ghost Button or a `<ButtonIcon variant="bare" size="xs" … />`. */
  action?: ReactNode;
  /** Row-sized title (14px semibold) for list items and records, instead of the 18px card heading. */
  compact?: boolean;
  titleAs?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  titleId?: string;
}

export function CardHeader({
  title,
  description,
  media,
  href,
  linkProps,
  action,
  compact = false,
  titleAs: Title = 'h3',
  titleId,
  className,
  ...rest
}: CardHeaderProps) {
  return (
    <div className={cx('ds-card__header', compact && 'ds-card__header--compact', className)} {...rest}>
      {media && <div className="ds-card__media">{media}</div>}
      <div className="ds-card__heading">
        <Title id={titleId} className="ds-card__title">
          {href ? (
            <a {...linkProps} href={safeHref(href)} className={cx('ds-card__link', linkProps?.className)}>
              {title}
            </a>
          ) : (
            title
          )}
        </Title>
        {description && <p className="ds-card__description">{description}</p>}
      </div>
      {action && <div className="ds-card__action">{action}</div>}
    </div>
  );
}

export interface CardDetail {
  label: ReactNode;
  value: ReactNode;
}

export interface CardDetailsProps extends HTMLAttributes<HTMLDListElement> {
  /** Key/value lines, rendered as a description list. */
  items: CardDetail[];
}

/** Key/value lines for a record ("Owner — Ada Lovelace"), as a `<dl>` of `<dt>`/`<dd>` pairs. */
export function CardDetails({ items, className, ...rest }: CardDetailsProps) {
  return (
    <dl className={cx('ds-card__details', className)} {...rest}>
      {items.map((item, index) => (
        <div key={index} className="ds-card__detail">
          <dt className="ds-card__detail-label">{item.label}</dt>
          <dd className="ds-card__detail-value">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ds-card__body', className)} {...rest} />;
}

export function CardFooter({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('ds-card__footer', className)} {...rest} />;
}
