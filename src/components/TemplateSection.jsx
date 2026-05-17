import { useState, useRef } from 'react';
import { parseFile, SUPPORTED_EXTENSIONS, MAX_FILE_SIZE } from '../utils/fileParser';

export default function TemplateSection({ value, onChange }) {
  const [tab, setTab] = useState('paste');
  const [dragover, setDragover] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef();

  async function processFile(file) {
    setFileError('');
    if (file.size > MAX_FILE_SIZE) {
      setFileError('파일 크기가 5MB를 초과합니다.');
      return;
    }
    setLoading(true);
    try {
      const text = await parseFile(file);
      setUploadedFile(file.name);
      onChange(text);
    } catch (e) {
      setFileError(e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragover(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }

  function handleFileInput(e) {
    const file = e.target.files[0];
    if (file) processFile(file);
    e.target.value = '';
  }

  function removeFile() {
    setUploadedFile(null);
    onChange('');
    setFileError('');
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-icon">📄</div>
        <div>
          <div className="panel-title">제안서 양식 (템플릿)</div>
          <div className="panel-subtitle">참고할 기존 제안서를 제공하세요</div>
        </div>
      </div>
      <div className="panel-body">
        <div className="tabs">
          <button className={`tab ${tab === 'paste' ? 'active' : ''}`} onClick={() => setTab('paste')}>
            텍스트 붙여넣기
          </button>
          <button className={`tab ${tab === 'upload' ? 'active' : ''}`} onClick={() => setTab('upload')}>
            파일 업로드
          </button>
        </div>

        {tab === 'paste' && (
          <>
            <label htmlFor="template-text">제안서 양식 텍스트</label>
            <textarea
              id="template-text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={`제안서 양식을 여기에 붙여넣으세요.\n\n예시:\n# 사업 제안서\n\n## 1. 사업 개요\n[내용]\n\n## 2. 목표 및 범위\n[내용]\n\n## 3. 추진 일정\n[내용]\n\n## 4. 예산\n[내용]`}
              style={{ minHeight: 260 }}
            />
            <div style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>💡</span>
              <span>PDF인 경우 텍스트를 복사하여 붙여넣기 해주세요</span>
            </div>
          </>
        )}

        {tab === 'upload' && (
          <>
            {uploadedFile ? (
              <div className="uploaded-file">
                <span className="file-icon">📎</span>
                <span>{uploadedFile}</span>
                <button className="remove-file" onClick={removeFile} aria-label="파일 제거">×</button>
              </div>
            ) : (
              <div
                className={`upload-zone ${dragover ? 'dragover' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragover(true); }}
                onDragLeave={() => setDragover(false)}
                onDrop={handleDrop}
                onClick={() => inputRef.current?.click()}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept={SUPPORTED_EXTENSIONS}
                  onChange={handleFileInput}
                  style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }}
                />
                <div className="upload-icon">{loading ? '⏳' : '📂'}</div>
                <div className="upload-text">
                  {loading ? '파일 처리 중...' : (
                    <><span>클릭</span> 또는 파일을 드래그하여 업로드</>
                  )}
                </div>
                <div className="upload-hint">지원 형식: .txt, .md, .docx (최대 5MB)</div>
              </div>
            )}
            {fileError && (
              <div className="alert alert-error">
                <span>❌</span><span>{fileError}</span>
              </div>
            )}
            {uploadedFile && value && (
              <div style={{ fontSize: 12, color: 'var(--text-dim)' }}>
                추출된 텍스트: {value.length.toLocaleString()}자
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
