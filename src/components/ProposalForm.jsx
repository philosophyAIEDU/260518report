export default function ProposalForm({ values, onChange, onGenerate, loading, hasApiKey, hasTemplate }) {
  const handleChange = (field) => (e) => onChange({ ...values, [field]: e.target.value });
  const handleCheck = (field) => (e) => onChange({ ...values, [field]: e.target.checked });

  const canGenerate = hasApiKey && hasTemplate && values.requirements.trim();

  return (
    <div className="panel">
      <div className="panel-header">
        <div className="panel-icon">✏️</div>
        <div>
          <div className="panel-title">새 제안서 정보</div>
          <div className="panel-subtitle">생성할 제안서의 내용을 입력하세요</div>
        </div>
      </div>
      <div className="panel-body">
        <div>
          <label htmlFor="proj-title">제안서 제목 <span style={{ color: 'var(--text-dim)' }}>(선택)</span></label>
          <input
            id="proj-title"
            type="text"
            value={values.title}
            onChange={handleChange('title')}
            placeholder="예: 2025년 디지털 전환 사업 제안서"
          />
        </div>

        <div>
          <label htmlFor="proj-client">발주처 / 클라이언트 <span style={{ color: 'var(--text-dim)' }}>(선택)</span></label>
          <input
            id="proj-client"
            type="text"
            value={values.client}
            onChange={handleChange('client')}
            placeholder="예: ○○주식회사"
          />
        </div>

        <div>
          <label htmlFor="proj-company">제안사 / 작성 기관 <span style={{ color: 'var(--text-dim)' }}>(선택)</span></label>
          <input
            id="proj-company"
            type="text"
            value={values.company}
            onChange={handleChange('company')}
            placeholder="예: ○○솔루션즈"
          />
        </div>

        <div>
          <label htmlFor="proj-requirements">핵심 요구사항 및 내용 *</label>
          <textarea
            id="proj-requirements"
            value={values.requirements}
            onChange={handleChange('requirements')}
            style={{ minHeight: 140 }}
            placeholder={`새 제안서에 담아야 할 내용을 자유롭게 서술하세요.\n\n예:\n- 사업 목적: 사내 업무 프로세스 디지털 전환\n- 예산: 5억원\n- 기간: 2025년 3월 ~ 12월 (10개월)\n- 주요 내용: ERP 시스템 도입, 클라우드 마이그레이션\n- 기대효과: 업무 효율 30% 향상`}
          />
        </div>

        <div>
          <label htmlFor="proj-language">작성 언어</label>
          <select id="proj-language" value={values.language} onChange={handleChange('language')}>
            <option value="ko">한국어</option>
            <option value="en">English</option>
          </select>
        </div>

        <div className="generate-options">
          <label style={{ flex: 1 }}>
            <input
              type="checkbox"
              checked={values.generateImage}
              onChange={handleCheck('generateImage')}
            />
            <span>이미지 생성 (커버 + 본문 섹션)</span>
            <span className="badge badge-accent" style={{ marginLeft: 6 }}>AI 이미지</span>
          </label>
        </div>

        {!hasApiKey && (
          <div className="alert alert-warning">
            <span>🔑</span>
            <span>상단의 <strong>API Key</strong> 버튼을 눌러 Gemini API Key를 먼저 입력해주세요.</span>
          </div>
        )}

        {hasApiKey && !hasTemplate && (
          <div className="alert alert-warning">
            <span>📄</span>
            <span>왼쪽 패널에 참고할 제안서 양식을 입력해주세요.</span>
          </div>
        )}

        <div className="generate-area">
          <button
            className="btn btn-primary"
            onClick={onGenerate}
            disabled={!canGenerate || loading}
          >
            {loading ? (
              <><span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />생성 중...</>
            ) : (
              <><span>✨</span>제안서 생성하기</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
