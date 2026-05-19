const TEXT_MODEL = 'gemini-3-flash-preview';
const IMAGE_MODEL = 'gemini-3.1-flash-image-preview';

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

async function callGemini(apiKey, model, body) {
  const res = await fetch(`${BASE_URL}/models/${model}:generateContent?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }
  return res.json();
}

export async function generateProposal({ apiKey, templateText, newRequirements, language }) {
  const systemInstruction = `당신은 전문 제안서 작성 전문가입니다. 제공된 제안서 양식을 분석하고, 새로운 요구사항에 맞는 제안서를 작성하세요.
- 제안서 양식의 구조, 형식, 섹션 구성을 그대로 따르세요
- 내용은 새로운 요구사항에 맞게 완전히 새로 작성하세요
- 전문적이고 설득력 있는 문체를 사용하세요
- 답변은 ${language === 'ko' ? '한국어' : language === 'en' ? '영어' : '한국어'}로 작성하세요
- Markdown 형식으로 작성하세요 (제목은 #, 소제목은 ##, ### 사용)`;

  const prompt = `[제안서 양식]
${templateText}

---

[새 제안서 요구사항]
${newRequirements}

위 양식의 구조를 참고하여 새 요구사항에 맞는 완전한 제안서를 작성해주세요.
양식의 모든 섹션을 포함하되, 내용은 새 요구사항에 맞게 작성하세요.`;

  const data = await callGemini(apiKey, TEXT_MODEL, {
    system_instruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 8192,
    },
  });

  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// Generates an interleaved text+image proposal in a single model call.
// Returns [{type:'text', content:string} | {type:'image', dataUrl:string}]
export async function generateProposalWithImages({ apiKey, templateText, newRequirements, language }) {
  const langLabel = language === 'en' ? '영어' : '한국어';

  const prompt = `당신은 전문 제안서 작성 전문가입니다. 아래 제안서 양식을 참고하여 새 요구사항에 맞는 완전한 제안서를 작성하세요.

작성 규칙:
- 제안서 양식의 구조와 섹션 구성을 그대로 따르세요
- 내용은 새로운 요구사항에 맞게 완전히 새로 작성하세요
- 텍스트는 Markdown 형식으로 작성하세요 (# 제목, ## 소제목, ### 세부 항목)
- 각 주요 섹션(## 헤딩) 바로 다음에 해당 섹션 내용을 시각적으로 표현하는 전문적인 비즈니스 이미지를 생성하세요
- 이미지 스타일: 클린하고 모던한 플랫 디자인, 파란색/보라색 계열, 해당 섹션 주제와 직접 관련된 시각적 은유
- 전문적이고 설득력 있는 문체를 사용하세요
- 답변은 ${langLabel}로 작성하세요

[제안서 양식]
${templateText}

---

[새 제안서 요구사항]
${newRequirements}

위 양식의 모든 섹션을 포함하여 완전한 제안서를 작성하고, 각 주요 섹션마다 적절한 이미지를 포함해주세요.`;

  const data = await callGemini(apiKey, IMAGE_MODEL, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['text', 'image'],
      temperature: 0.7,
    },
  });

  const parts = data.candidates?.[0]?.content?.parts || [];
  if (!parts.length) throw new Error('제안서 생성 결과를 받지 못했습니다.');

  return parts
    .map((part) => {
      if (part.text !== undefined) return { type: 'text', content: part.text };
      if (part.inlineData) return {
        type: 'image',
        dataUrl: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
      };
      return null;
    })
    .filter(Boolean);
}

export async function validateApiKey(apiKey) {
  const res = await fetch(
    `${BASE_URL}/models/${TEXT_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'test' }] }],
        generationConfig: { maxOutputTokens: 5 },
      }),
    }
  );
  if (res.status === 400 || res.status === 200) return true;
  if (res.status === 401 || res.status === 403) return false;
  return true;
}
