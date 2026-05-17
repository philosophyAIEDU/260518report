import mammoth from 'mammoth';

export async function parseFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();

  if (ext === 'txt' || ext === 'md') {
    return await readAsText(file);
  }

  if (ext === 'docx') {
    const buffer = await readAsArrayBuffer(file);
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }

  if (ext === 'pdf') {
    throw new Error('PDF는 직접 텍스트 붙여넣기를 이용해주세요.');
  }

  throw new Error(`지원하지 않는 파일 형식입니다: .${ext}`);
}

function readAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('파일 읽기 실패'));
    reader.readAsText(file, 'UTF-8');
  });
}

function readAsArrayBuffer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('파일 읽기 실패'));
    reader.readAsArrayBuffer(file);
  });
}

export const SUPPORTED_EXTENSIONS = '.txt,.md,.docx';
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
