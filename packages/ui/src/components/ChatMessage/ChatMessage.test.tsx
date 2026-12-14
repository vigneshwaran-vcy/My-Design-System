import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { ChatMessage } from './ChatMessage';

describe('ChatMessage', () => {
  it('is an article named by its sender', () => {
    render(<ChatMessage from="assistant" name="Atlas">Hello</ChatMessage>);
    const article = screen.getByRole('article', { name: 'Atlas' });
    expect(article).toHaveClass('ds-chat-message--assistant', 'ds-chat-message--plain', 'ds-chat-message--md');
    expect(article).toHaveTextContent('Hello');
  });

  it('puts user messages in a bubble with a screen-reader-only name', () => {
    render(<ChatMessage from="user">Hi there</ChatMessage>);
    const article = screen.getByRole('article', { name: 'You' });
    expect(article).toHaveClass('ds-chat-message--bubble');
    expect(article.querySelector('.ds-chat-message__header')).toHaveClass('ds-visually-hidden');
    expect(article.querySelector('.ds-chat-message__mark')).toBeNull();
  });

  it('shows the AI mark for the assistant, hidden from assistive tech, and can drop it', () => {
    const { container, rerender } = render(<ChatMessage>Text</ChatMessage>);
    expect(container.querySelector('.ds-chat-message__avatar')).toHaveAttribute('aria-hidden', 'true');
    rerender(<ChatMessage avatar={null}>Text</ChatMessage>);
    expect(container.querySelector('.ds-chat-message__avatar')).toBeNull();
  });

  it('renders the timestamp as a <time>', () => {
    render(<ChatMessage timestamp="10:24" dateTime="2026-12-14T10:24">Hi</ChatMessage>);
    expect(screen.getByText('10:24').tagName).toBe('TIME');
    expect(screen.getByText('10:24')).toHaveAttribute('datetime', '2026-12-14T10:24');
  });

  it('shows a named typing indicator while pending and marks the message busy', () => {
    render(<ChatMessage status="pending" name="Atlas" />);
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('img', { name: 'Atlas is typing' })).toBeInTheDocument();
  });

  it('adds a decorative caret while streaming', () => {
    const { container } = render(<ChatMessage status="streaming">Partial</ChatMessage>);
    expect(container.querySelector('.ds-chat-message__caret')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows the error as text, not colour alone', () => {
    render(<ChatMessage status="error" error="Network error" />);
    expect(screen.getByText('Network error')).toBeInTheDocument();
    expect(screen.getByRole('article')).not.toHaveAttribute('aria-busy');
  });

  it('renders reasoning, footer and actions slots in order', () => {
    const { container } = render(
      <ChatMessage reasoning={<span>R</span>} footer={<span>F</span>} actions={<span>A</span>}>
        Body
      </ChatMessage>,
    );
    const parts = [...container.querySelectorAll('.ds-chat-message__main > div')].map((el) => el.className);
    expect(parts).toEqual([
      'ds-chat-message__reasoning',
      'ds-chat-message__body',
      'ds-chat-message__footer',
      'ds-chat-message__actions',
    ]);
  });

  it('forwards ref and rest props', () => {
    const ref = createRef<HTMLElement>();
    render(<ChatMessage ref={ref} data-testid="m">x</ChatMessage>);
    expect(ref.current).toBe(screen.getByTestId('m'));
  });
});
