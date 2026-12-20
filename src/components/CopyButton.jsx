import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

// VoiceOver skips a message identical to the previous one, so make repeats differ.
let lastMessage = '';

const CopyButton = ({ text, label }) => {
  const [message, setMessage] = useState('');
  const [state, setState] = useState(null); // 'copied' | 'failed' | null
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    clearTimeout(timer.current);
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = false; // clipboard can be denied or unavailable outside HTTPS
    }
    let next = ok ? 'Copied' : 'Copy failed';
    if (next === lastMessage) next += '\u00A0';
    lastMessage = next;

    setMessage('');
    setState(ok ? 'copied' : 'failed');
    requestAnimationFrame(() => setMessage(next));
    timer.current = setTimeout(() => {
      setState(null);
      setMessage('');
    }, 2000);
  };

  return (
    <span className="relative inline-flex shrink-0">
      <button
        type="button"
        className="icon-btn"
        aria-label={label}
        title={label}
        onClick={copy}
        data-copied={state === 'copied' ? '' : undefined}
      >
        {state === 'copied'
          ? <Check size={16} aria-hidden="true" className="text-primary" />
          : <Copy size={16} aria-hidden="true" />}
      </button>
      {/* Visible bubble and live region in one element, kept outside the button */}
      <span className="copy-tip" role="status">{message}</span>
    </span>
  );
};

export default CopyButton;
