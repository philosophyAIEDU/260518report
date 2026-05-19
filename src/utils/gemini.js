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

async function callImageModel(apiKey, prompt) {
  const data = await callGemini(apiKey, IMAGE_MODEL, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['image'],
      temperature: 0.4,
    },
  });

  const parts = data.candidates?.[0]?.content?.parts || [];
  const imgPart = parts.find((p) => p.inlineData);
  if (!imgPart) throw new Error('이미지 생성 결과를 받지 못했습니다.');

  return `data:${imgPart.inlineData.mimeType};base64,${imgPart.inlineData.data}`;
}

export async function generateCoverImage({ apiKey, proposalTitle, proposalSummary }) {
  const prompt = `Create a professional, modern business proposal cover image for:
Title: "${proposalTitle}"
Context: ${proposalSummary}

Style: Clean, corporate, professional. Use a blue/purple gradient background with subtle geometric shapes. Include abstract business icons or elements. The image should look like a professional document cover page. High quality, 16:9 aspect ratio.`;

  return callImageModel(apiKey, prompt);
}

export async function generateSectionImage({ apiKey, sectionTitle, sectionContent, proposalContext }) {
  const prompt = `Create a professional business illustration for a proposal section.
Section title: "${sectionTitle}"
Section content: ${sectionContent.slice(0, 300)}
Overall proposal context: ${proposalContext}

Style: Clean, modern flat design illustration. Professional business visual. Blue/purple color palette. Conceptual visual metaphor directly relevant to "${sectionTitle}". Wide banner format, 16:9 ratio.`;

  return callImageModel(apiKey, prompt);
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
