import { createContext, forwardRef, useContext, type ReactNode, type SVGAttributes } from 'react';
import { cx } from '../../utils/cx';
import { duotoneIcons, icons, type IconName } from './icons.generated';
import './Icon.css';

export type { IconName };
export type IconSize = 'xs' | 'sm' | 'md' | 'lg';
/** `linear`: Solar Linear, for controls and UI. `duotone`: Solar Line Duotone, for visual areas only. */
export type IconTone = 'linear' | 'duotone';

const IconToneContext = createContext<IconTone>('linear');

/**
 * Sets the default tone for every Icon inside it. Visual areas (empty-state tiles, upload drop zones, feature
 * tiles) wrap their icon slot in `tone="duotone"`; controls and UI stay Linear.
 */
export function IconToneProvider({ tone, children }: { tone: IconTone; children?: ReactNode }) {
  return <IconToneContext.Provider value={tone}>{children}</IconToneContext.Provider>;
}

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'dangerouslySetInnerHTML'> {
  /** A Solar Linear icon (see `icons.generated.ts`; add more in `scripts/build-icons.mjs`). */
  name: IconName;
  /** 12 / 16 / 20 / 24. Leave unset to let the parent component's CSS size it. */
  size?: IconSize;
  /** Accessible name. Without it the icon is decorative and hidden from assistive tech. */
  label?: string;
  /**
   * `duotone` draws one part in a lighter tone. Use it only in visual areas (empty states, drop zones, feature
   * tiles), never on controls. Defaults to the nearest IconToneProvider, else `linear`.
   */
  tone?: IconTone;
}

/** Solar Linear (or Line Duotone) icon. Inherits `currentColor`, so set the colour on the parent. */
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ name, size, label, tone, className, ...rest }, ref) {
  const contextTone = useContext(IconToneContext);
  const name_ = label ?? rest['aria-label'];
  const resolvedTone = tone ?? contextTone;
  const has = (map: object) => Object.prototype.hasOwnProperty.call(map, name);
  // Bodies come from the generated Solar maps, never from user input. Icons without a duotone stay Linear.
  const body = resolvedTone === 'duotone' && has(duotoneIcons) ? duotoneIcons[name] : has(icons) ? icons[name] : '';
  return (
    <svg
      ref={ref}
      viewBox="0 0 24 24"
      className={cx('ds-icon', size && `ds-icon--${size}`, className)}
      focusable="false"
      data-icon={name}
      data-tone={resolvedTone}
      {...rest}
      // `aria-label` passed directly names the icon just like `label` (4.1.2).
      role={name_ ? 'img' : undefined}
      aria-label={name_}
      aria-hidden={name_ ? undefined : true}
      dangerouslySetInnerHTML={{ __html: body ?? '' }}
    />
  );
});

export const iconNames = Object.keys(icons) as IconName[];
