import { useState } from 'react';

export default function ApiKeyModal({ apiKey, onSave, onClose }) {
  const [value, setValue] = useState(apiKey || '');
  const [show, setShow] = useState(false);

  function handleSave() {
    onSave(value.trim());
    onClose();
  }

  function handleClear() {
    setValue('');
    onSave('');
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <span className="modal-title" id="modal-title">🔑 Google Gemini API Key</span>
          <button className="modal-close" onClick={onClose} aria-label="닫기">×</button>
        </div>
        <div className="modal-body">
          <div className="alert alert-warning">
            <span>⚠️</span>
            <span>API Key는 브라우저 localStorage에만 저장되며 서버로 전송되지 않습니다.</span>
          </div>
          <div>
            <label htmlFor="api-key-input">API Key</label>
            <div style={{ position: 'relative' }}>
              <input
                id="api-key-input"
                type={show ? 'text' : 'password'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="AIza..."
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                style={{ paddingRight: '44px' }}
                autoFocus
              />
              <button
                onClick={() => setShow(!show)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', fontSize: 16, padding: '4px',
                }}
                aria-label={show ? '숨기기' : '보기'}
                tabIndex={-1}
              >
                {show ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.7 }}>
            <div>Google AI Studio에서 API Key를 발급받을 수 있습니다.</div>
            <div>사용 모델: <code style={{ background: 'var(--surface3)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>gemini-3-flash-preview</code>, <code style={{ background: 'var(--surface3)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>gemini-3.1-flash-image-preview</code></div>
          </div>
        </div>
        <div className="modal-footer">
          {apiKey && (
            <button className="btn btn-ghost" onClick={handleClear}>삭제</button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={onClose}>취소</button>
          <button
            className="btn btn-primary btn-sm"
            onClick={handleSave}
            disabled={!value.trim()}
            style={{ width: 'auto' }}
          >
            저장
          </button>
        </div>
      </div>
    </div>
  );
}
