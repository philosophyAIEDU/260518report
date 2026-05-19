import { useState, useRef } from 'react';

function markdownToHtml(md) {
  if (!md) return '';
  let html = md
    // code blocks
    .replace(/```[\s\S]*?```/g, (m) => {
      const code = m.replace(/^```[^\n]*\n?/, '').replace(/```$/, '');
      return `<pre style="background:#f5f5f5;padding:12px;border-radius:6px;overflow-x:auto;font-size:12px;margin:12px 0"><code>${escHtml(code)}</code></pre>`;
    })
    // headings
    .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    // hr
    .replace(/^---+$/gm, '<hr>')
    // bold, italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // inline code
    .replace(/`([^`]+)`/g, '<code style="background:#f0f0f8;padding:2px 5px;border-radius:3px;font-size:12px">$1</code>')
    // tables
    .replace(/(\|.+\|\n)+/g, convertTable)
    // unordered list
    .replace(/^[*\-] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]+?<\/li>)(?!\n<li>)/g, '<ul>$1</ul>')
    // ordered list
    .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
    // paragraphs
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/\n/g, '<br>');

  return `<p>${html}</p>`
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<h[1-6]>)/g, '$1')
    .replace(/(<\/h[1-6]>)<\/p>/g, '$1')
    .replace(/<p>(<ul>|<ol>|<pre>|<hr>)/g, '$1')
    .replace(/(<\/ul>|<\/ol>|<\/pre>|<\/hr>)<\/p>/g, '$1');
}

function convertTable(match) {
  const rows = match.trim().split('\n').filter(Boolean);
  if (rows.length < 2) return match;

  const isHeader = rows[1].replace(/[\s\-:|]/g, '') === '';
  let html = '<table><thead><tr>';

  rows[0].split('|').filter(c => c.trim()).forEach(cell => {
    html += `<th>${cell.trim()}</th>`;
  });
  html += '</tr></thead><tbody>';

  const dataRows = isHeader ? rows.slice(2) : rows.slice(1);
  dataRows.forEach(row => {
    html += '<tr>';
    row.split('|').filter(c => c.trim()).forEach(cell => {
      html += `<td>${cell.trim()}</td>`;
    });
    html += '</tr>';
  });

  html += '</tbody></table>';
  return html;
}

function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function ProposalResult({ markdown, proposalParts, withImages, loading, loadingStep, error }) {
  const [copied, setCopied] = useState(false);
  const contentRef = useRef();

  const hasParts = proposalParts && proposalParts.length > 0;

  function handleCopy() {
    navigator.clipboard.writeText(markdown).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleDownload() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proposal.md';
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDownloadHtml() {
    let bodyContent;
    if (hasParts) {
      bodyContent = proposalParts.map((part) => {
        if (part.type === 'text') return markdownToHtml(part.content);
        if (part.type === 'image') {
          return `<img src="${part.dataUrl}" alt="제안서 이미지" style="width:100%;max-height:260px;object-fit:cover;border-radius:8px;margin:16px 0 24px">`;
        }
        return '';
      }).join('');
    } else {
      bodyContent = markdownToHtml(markdown);
    }

    const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>제안서</title>
<style>
  body { font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif; max-width: 820px; margin: 40px auto; padding: 0 20px; color: #1a1a2e; line-height: 1.8; }
  h1 { font-size: 26px; color: #1a1a2e; margin-bottom: 8px; }
  h2 { font-size: 19px; color: #2d2d4e; border-bottom: 2px solid #6c63ff; padding-bottom: 6px; margin: 28px 0 10px; }
  h3 { font-size: 16px; color: #3d3d5e; margin: 20px 0 8px; }
  p { color: #3a3a5c; margin-bottom: 14px; }
  ul, ol { margin: 0 0 14px 20px; color: #3a3a5c; }
  li { margin-bottom: 6px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
  th { background: #6c63ff; color: white; padding: 10px 12px; text-align: left; font-size: 13px; }
  td { padding: 8px 12px; border-bottom: 1px solid #e8e8f0; font-size: 13px; color: #3a3a5c; }
  strong { color: #1a1a2e; }
  hr { border: none; border-top: 2px solid #e8e8f0; margin: 24px 0; }
  img { max-width: 100%; border-radius: 8px; }
  pre { background: #f5f5f5; padding: 12px; border-radius: 6px; overflow-x: auto; }
  code { background: #f0f0f8; padding: 2px 5px; border-radius: 3px; font-size: 12px; }
</style>
</head>
<body>
${bodyContent}
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proposal.html';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!loading && !markdown && !error) return null;

  const steps = withImages
    ? [
        { id: 'analyze', label: '제안서 양식 분석 중...' },
        { id: 'generate', label: 'AI가 제안서와 이미지를 함께 작성 중...' },
      ]
    : [
        { id: 'analyze', label: '제안서 양식 분석 중...' },
        { id: 'generate', label: 'AI가 제안서 작성 중...' },
      ];

  return (
    <div className="result-panel visible">
      <div className="panel">
        <div className="result-header">
          <div className="result-title">
            <span>📝</span>
            <span>생성된 제안서</span>
            {markdown && <span className="badge badge-success">완료</span>}
          </div>
          {markdown && (
            <div className="result-actions">
              <button className="btn btn-secondary btn-sm" onClick={handleCopy}>
                {copied ? '✅ 복사됨' : '📋 마크다운 복사'}
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleDownload}>
                ⬇️ .md 저장
              </button>
              <button className="btn btn-secondary btn-sm" onClick={handleDownloadHtml}>
                🌐 HTML 저장
              </button>
            </div>
          )}
        </div>

        <div className="result-body">
          {loading && (
            <div className="loading-overlay">
              <div className="spinner" />
              <div className="loading-text">AI가 제안서를 작성하고 있습니다...</div>
              <div className="loading-steps">
                {steps.map((step) => (
                  <div
                    key={step.id}
                    className={`loading-step ${loadingStep === step.id ? 'active' : ''} ${
                      steps.findIndex(s => s.id === loadingStep) > steps.findIndex(s => s.id === step.id)
                        ? 'done'
                        : ''
                    }`}
                  >
                    <span className="step-indicator">
                      {steps.findIndex(s => s.id === loadingStep) > steps.findIndex(s => s.id === step.id)
                        ? '✅'
                        : loadingStep === step.id
                        ? '⏳'
                        : '○'}
                    </span>
                    <span>{step.label}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && !loading && (
            <div className="alert alert-error" style={{ margin: '0 0 16px' }}>
              <span>❌</span><span>{error}</span>
            </div>
          )}

          {!loading && (hasParts || markdown) && (
            <div className="proposal-content" ref={contentRef}>
              {hasParts
                ? proposalParts.map((part, i) => {
                    if (part.type === 'text') {
                      return (
                        <div
                          key={i}
                          dangerouslySetInnerHTML={{ __html: markdownToHtml(part.content) }}
                        />
                      );
                    }
                    if (part.type === 'image') {
                      return (
                        <img
                          key={i}
                          src={part.dataUrl}
                          alt="제안서 이미지"
                          className="inline-section-image"
                        />
                      );
                    }
                    return null;
                  })
                : <div dangerouslySetInnerHTML={{ __html: markdownToHtml(markdown) }} />
              }
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
