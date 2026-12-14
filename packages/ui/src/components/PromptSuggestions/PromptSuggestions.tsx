import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Icon, type IconName } from '../Icon';
import './PromptSuggestions.css';

export type PromptSuggestionsVariant = 'chip' | 'card';
export type PromptSuggestionsSize = 'sm' | 'md';

export interface PromptSuggestion {
  /** Stable key; defaults to the label. */
  id?: string;
  /** The visible text, and the button's accessible name. */
  label: string;
  /** Second line (card variant only). */
  description?: ReactNode;
  /** Leading icon: a Solar icon name or any node. Decorative. */
  icon?: IconName | ReactNode;
  /** The full prompt to send, when it differs from the label. */
  prompt?: string;
}

export interface PromptSuggestionsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> {
  items: PromptSuggestion[];
  /** Called with the chosen suggestion; send `item.prompt ?? item.label` or put it in the composer. */
  onSelect?: (item: PromptSuggestion) => void;
  /** Accessible name of the group; shown above it when `showLabel` is set. */
  label?: string;
  showLabel?: boolean;
  /** chip: a row of rounded buttons (follow-ups) · card: a grid of tiles with a description (empty chat). */
  variant?: PromptSuggestionsVariant;
  /** chip heights: sm 26 · md 32. Cards pad sm 12 · md 16. */
  size?: PromptSuggestionsSize;
  disabled?: boolean;
}

const renderIcon = (icon: PromptSuggestion['icon'], size: 'sm' | 'md') =>
  typeof icon === 'string' ? <Icon name={icon as IconName} size={size} /> : icon;

/**
 * Suggested prompts: starter cards for an empty chat, or follow-up chips under a reply. Each is a button; picking one
 * calls `onSelect`. For removable values use Pill.
 */
export const PromptSuggestions = forwardRef<HTMLDivElement, PromptSuggestionsProps>(function PromptSuggestions(
  {
    items,
    onSelect,
    label = 'Suggested prompts',
    showLabel = false,
    variant = 'chip',
    size = 'md',
    disabled = false,
    className,
    ...rest
  },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={showLabel ? undefined : label}
      className={cx('ds-prompt-suggestions', `ds-prompt-suggestions--${variant}`, `ds-prompt-suggestions--${size}`, className)}
      {...rest}
    >
      {showLabel && <p className="ds-prompt-suggestions__label">{label}</p>}
      <ul className="ds-prompt-suggestions__list" role="list">
        {items.map((item) => (
          <li key={item.id ?? item.label} className="ds-prompt-suggestions__item">
            <button
              type="button"
              className="ds-prompt-suggestions__button"
              disabled={disabled}
              onClick={() => onSelect?.(item)}
            >
              {item.icon && (
                <span className="ds-prompt-suggestions__icon" aria-hidden="true">
                  {renderIcon(item.icon, variant === 'card' && size === 'md' ? 'md' : 'sm')}
                </span>
              )}
              <span className="ds-prompt-suggestions__text">
                <span className="ds-prompt-suggestions__title">{item.label}</span>
                {variant === 'card' && item.description && (
                  <span className="ds-prompt-suggestions__description">{item.description}</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});
