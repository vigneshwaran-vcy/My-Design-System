import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { cx } from '../../utils/cx';
import './Tabs.css';

export type TabsOrientation = 'horizontal' | 'vertical';
export type TabsVariant = 'underline' | 'pill' | 'folder';
export type TabsSize = 'sm' | 'md';

interface TabsContextValue {
  baseId: string;
  value: string | undefined;
  setValue: (value: string) => void;
  orientation: TabsOrientation;
  variant: TabsVariant;
  size: TabsSize;
  tabId: (value: string) => string;
  panelId: (value: string) => string;
  /** Mounted TabPanels by value (true = forceMount), so tabs only point `aria-controls` at panels that exist. */
  panels: Record<string, boolean>;
  registerPanel: (value: string, forceMount: boolean) => () => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error(`<${component}> must be rendered inside <Tabs>.`);
  return ctx;
}

const slug = (value: string) => value.replace(/[^a-zA-Z0-9_-]/g, '-');

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange'> {
  /** Controlled selected tab value. */
  value?: string;
  /** Initial selected tab value (uncontrolled). */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  /**
   * `underline` = accent bar under the selected tab · `pill` = segmented track with a raised selected pill ·
   * `folder` = the selected tab joins the panel surface below it, so the content reads as scoped to that tab
   * (use inside a section or card; always horizontal).
   */
  variant?: TabsVariant;
  /** `folder` only: sit the tabs and panel in a tinted frame (default). Off = the panel surface stands alone. */
  framed?: boolean;
  size?: TabsSize;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { value, defaultValue, onValueChange, orientation: orientationProp = 'horizontal', variant = 'underline', framed = true, size = 'md', className, children, ...rest },
  ref,
) {
  const baseId = useId();
  // Folder tabs only make sense along the top edge.
  const orientation = variant === 'folder' ? 'horizontal' : orientationProp;
  const [internal, setInternal] = useState(defaultValue);
  const selected = value !== undefined ? value : internal;

  const setValue = useCallback(
    (next: string) => {
      if (value === undefined) setInternal(next);
      if (next !== selected) onValueChange?.(next);
    },
    [value, selected, onValueChange],
  );

  const [panels, setPanels] = useState<Record<string, boolean>>({});
  const registerPanel = useCallback((panelValue: string, forceMount: boolean) => {
    setPanels((prev) => (prev[panelValue] === forceMount ? prev : { ...prev, [panelValue]: forceMount }));
    return () =>
      setPanels((prev) => {
        if (!(panelValue in prev)) return prev;
        const next = { ...prev };
        delete next[panelValue];
        return next;
      });
  }, []);

  const ctx = useMemo<TabsContextValue>(
    () => ({
      baseId,
      value: selected,
      setValue,
      orientation,
      variant,
      size,
      tabId: (v) => `ds-tabs-${baseId}-tab-${slug(v)}`,
      panelId: (v) => `ds-tabs-${baseId}-panel-${slug(v)}`,
      panels,
      registerPanel,
    }),
    [baseId, selected, setValue, orientation, variant, size, panels, registerPanel],
  );

  return (
    <TabsContext.Provider value={ctx}>
      <div
        ref={ref}
        className={cx(
          'ds-tabs',
          `ds-tabs--${orientation}`,
          `ds-tabs--${variant}`,
          variant === 'folder' && `ds-tabs--${framed ? 'framed' : 'plain'}`,
          `ds-tabs--${size}`,
          className,
        )}
        data-orientation={orientation}
        {...rest}
      >
        {children}
      </div>
    </TabsContext.Provider>
  );
});

export type TabListProps = HTMLAttributes<HTMLDivElement>;

/**
 * The value of the tab that holds the list's single Tab stop. Normally the selected tab; when no tab matches
 * the value or the selected tab is disabled, the first enabled tab, so the list is never unreachable by Tab.
 */
const TabStopContext = createContext<string | undefined>(undefined);

export const TabList = forwardRef<HTMLDivElement, TabListProps>(function TabList({ className, onKeyDown, children, ...rest }, ref) {
  const { orientation, setValue, value: selectedValue } = useTabsContext('TabList');
  const listRef = useRef<HTMLDivElement | null>(null);
  const [tabStop, setTabStop] = useState<string | undefined>(selectedValue);

  // Re-checked after every render: tabs can be added, removed or disabled without the list knowing.
  useLayoutEffect(() => {
    const enabled = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? []);
    const values = enabled.map((tab) => tab.dataset.value);
    const next = selectedValue !== undefined && values.includes(selectedValue) ? selectedValue : values[0];
    if (next !== tabStop) setTabStop(next);
  });

  const setRefs = (node: HTMLDivElement | null) => {
    listRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const tabs = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])') ?? []);
    if (tabs.length === 0) return;
    const current = tabs.indexOf(document.activeElement as HTMLButtonElement);
    const prevKey = orientation === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    const nextKey = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';

    let target = -1;
    switch (event.key) {
      case nextKey:
        target = current < 0 ? 0 : (current + 1) % tabs.length;
        break;
      case prevKey:
        target = current < 0 ? tabs.length - 1 : (current - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        target = 0;
        break;
      case 'End':
        target = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const tab = tabs[target];
    tab.focus();
    // Automatic activation: moving focus selects the tab.
    const value = tab.dataset.value;
    if (value !== undefined) setValue(value);
  };

  return (
    <div
      ref={setRefs}
      role="tablist"
      aria-orientation={orientation}
      className={cx('ds-tabs__list', className)}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      <TabStopContext.Provider value={tabStop}>{children}</TabStopContext.Provider>
    </div>
  );
});

export interface TabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  /** Decorative leading icon (hidden from assistive tech). */
  icon?: ReactNode;
  /** Trailing count or status, e.g. a Badge or a number. */
  badge?: ReactNode;
}

export const Tab = forwardRef<HTMLButtonElement, TabProps>(function Tab(
  { value, icon, badge, disabled, className, children, onClick, ...rest },
  ref,
) {
  const { value: selectedValue, setValue, tabId, panelId, panels } = useTabsContext('Tab');
  const tabStop = useContext(TabStopContext);
  const selected = selectedValue === value;
  // Only reference a panel that is actually in the DOM (selected, or kept mounted with forceMount).
  const panelRendered = value in panels && (selected || panels[value]);

  return (
    <button
      ref={ref}
      id={tabId(value)}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelRendered ? panelId(value) : undefined}
      tabIndex={(tabStop === undefined ? selected : tabStop === value) ? 0 : -1}
      disabled={disabled}
      data-value={value}
      data-state={selected ? 'active' : 'inactive'}
      className={cx('ds-tabs__tab', selected && 'ds-tabs__tab--selected', className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && !disabled) setValue(value);
      }}
      {...rest}
    >
      {icon && (
        <span className="ds-tabs__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="ds-tabs__label">{children}</span>
      {badge !== undefined && badge !== null && <span className="ds-tabs__badge">{badge}</span>}
    </button>
  );
});

export interface TabPanelProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  /** Keep the panel mounted (but hidden) when not selected. */
  forceMount?: boolean;
}

export const TabPanel = forwardRef<HTMLDivElement, TabPanelProps>(function TabPanel(
  { value, forceMount = false, className, children, ...rest },
  ref,
) {
  const { value: selectedValue, tabId, panelId, registerPanel } = useTabsContext('TabPanel');
  const selected = selectedValue === value;
  useLayoutEffect(() => registerPanel(value, forceMount), [registerPanel, value, forceMount]);
  if (!selected && !forceMount) return null;

  return (
    <div
      ref={ref}
      id={panelId(value)}
      role="tabpanel"
      aria-labelledby={tabId(value)}
      tabIndex={0}
      hidden={!selected}
      data-state={selected ? 'active' : 'inactive'}
      className={cx('ds-tabs__panel', className)}
      {...rest}
    >
      {children}
    </div>
  );
});
