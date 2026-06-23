import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ChatBox from '../ChatBox';

describe('ChatBox', () => {
  const sampleMessages = [
    { sender: 'Alice', text: 'Hello!', timestamp: new Date() },
    { sender: 'Me', text: 'Hi!', timestamp: new Date() },
  ];

  it('renders messages correctly', () => {
    render(<ChatBox messages={sampleMessages} onSendMessage={() => {}} currentUser="Me" />);
    expect(screen.getByText('Hello!')).toBeInTheDocument();
    expect(screen.getByText('Hi!')).toBeInTheDocument();
  });

  it('sends a new message when send button is clicked', () => {
    const mockSend = vi.fn();
    render(<ChatBox messages={[]} onSendMessage={mockSend} currentUser="Me" />);

    fireEvent.change(screen.getByTestId('chat-input'), { target: { value: 'Test message' } });
    fireEvent.click(screen.getByTestId('send-button'));

    expect(mockSend).toHaveBeenCalledWith(expect.objectContaining({
      sender: 'Me',
      text: 'Test message',
    }));
  });

  it('does not send an empty message', () => {
    const mockSend = vi.fn();
    render(<ChatBox messages={[]} onSendMessage={mockSend} currentUser="Me" />);

    fireEvent.change(screen.getByTestId('chat-input'), { target: { value: ' ' } });
    fireEvent.click(screen.getByTestId('send-button'));

    expect(mockSend).not.toHaveBeenCalled();
  });
});
