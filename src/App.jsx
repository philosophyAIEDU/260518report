import { useState, useEffect } from 'react';
import './App.css';
import ApiKeyModal from './components/ApiKeyModal';
import TemplateSection from './components/TemplateSection';
import ProposalForm from './components/ProposalForm';
import ProposalResult from './components/ProposalResult';
import { generateProposal, generateCoverImage, generateSectionImage } from './utils/gemini';

const STORAGE_KEY = 'gemini_api_key';

function parseSections(markdown) {
  const lines = markdown.split('\n');
  const sections = [];
  let current = null;
  let h2Index = 0;

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (current) sections.push(current);
      current = { index: h2Index++, title: line.replace(/^## /, '').trim(), content: '' };
    } else if (current) {
      current.content += line + '\n';
    }
  }
  if (current) sections.push(current);
  return sections;
}

const defaultForm = {
  title: '',
  client: '',
  company: '',
  requirements: '',
  language: 'ko',
  generateImage: false,
};

export default function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const [showModal, setShowModal] = useState(false);
  const [template, setTemplate] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [result, setResult] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [inlineImages, setInlineImages] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!apiKey) setShowModal(true);
  }, []);

  function saveApiKey(key) {
    setApiKey(key);
    if (key) localStorage.setItem(STORAGE_KEY, key);
    else localStorage.removeItem(STORAGE_KEY);
  }

  async function handleGenerate() {
    setError('');
    setResult('');
    setCoverImage('');
    setInlineImages([]);
    setLoading(true);

    try {
      setLoadingStep('analyze');
      await new Promise(r => setTimeout(r, 400));

      setLoadingStep('generate');

      const requirements = [
        form.title && `제목: ${form.title}`,
        form.client && `발주처: ${form.client}`,
        form.company && `제안사: ${form.company}`,
        form.requirements,
      ].filter(Boolean).join('\n');

      const text = await generateProposal({
        apiKey,
        templateText: template,
        newRequirements: requirements,
        language: form.language,
      });

      setResult(text);

      if (form.generateImage) {
        setLoadingStep('image');
        try {
          const img = await generateCoverImage({
            apiKey,
            proposalTitle: form.title || '사업 제안서',
            proposalSummary: form.requirements.slice(0, 200),
          });
          setCoverImage(img);
        } catch {
          // image failure is non-fatal
        }

        setLoadingStep('inline-images');
        try {
          const sections = parseSections(text);
          const proposalContext = `${form.title || ''} ${form.requirements.slice(0, 150)}`.trim();
          const images = [];
          for (const section of sections.slice(0, 3)) {
            try {
              const img = await generateSectionImage({
                apiKey,
                sectionTitle: section.title,
                sectionContent: section.content,
                proposalContext,
              });
              images.push({ index: section.index, dataUrl: img });
            } catch {
              // skip failed section image
            }
          }
          setInlineImages(images);
        } catch {
          // inline image failure is non-fatal
        }
      }
    } catch (e) {
      setError(e.message || '제안서 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
      setLoadingStep('');
    }

    setTimeout(() => {
      document.getElementById('result-section')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-brand">
          <div className="brand-icon">✨</div>
          <span>제안서 생성기</span>
        </div>
        <div className="header-actions">
          <button
            className={`btn-api-key ${apiKey ? 'has-key' : ''}`}
            onClick={() => setShowModal(true)}
          >
            <span className="dot" />
            {apiKey ? 'API Key 설정됨' : 'API Key 입력'}
          </button>
        </div>
      </header>

      <main className="main">
        <TemplateSection value={template} onChange={setTemplate} />
        <ProposalForm
          values={form}
          onChange={setForm}
          onGenerate={handleGenerate}
          loading={loading}
          hasApiKey={!!apiKey}
          hasTemplate={!!template.trim()}
        />

        <div id="result-section" style={{ gridColumn: '1 / -1' }}>
          <ProposalResult
            markdown={result}
            coverImage={coverImage}
            inlineImages={inlineImages}
            loading={loading}
            loadingStep={loadingStep}
            error={error}
          />
        </div>
      </main>

      <footer style={{
        textAlign: 'center', padding: '20px', fontSize: 12,
        color: 'var(--text-dim)', borderTop: '1px solid var(--border)',
      }}>
        Powered by Google Gemini · API Key는 브라우저에서만 처리됩니다
      </footer>

      {showModal && (
        <ApiKeyModal
          apiKey={apiKey}
          onSave={saveApiKey}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
