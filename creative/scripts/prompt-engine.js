export const DEFAULTS = Object.freeze({ id: 'rembrandt', ratio: '9:16', type: 'basic', language: 'ko' });
export const RATIOS = Object.freeze(['9:16', '4:5', '1:1', '16:9', 'original']);
const original = { ko: '원본 이미지의 화면 비율과 프레이밍을 유지해주세요.', en: 'Keep the original image aspect ratio and framing.' };
const subjectDetails = {
  ko: '인물 사진은 얼굴의 특징, 피부 고유의 색과 질감, 표정과 자세를 유지해주세요. 네일 사진은 손 모양과 자세, 손톱 길이와 형태, 디자인 및 고유 색을 유지해주세요.',
  en: 'For portraits, preserve facial features, natural skin tone and texture, expression, and pose. For nail photos, preserve hand shape and pose, nail length and shape, nail art, and inherent polish colors.',
};
const templates = {
  ko: {
    basic(style, aspect) {
      return `첨부한 사진을 기준으로 피사체의 형태, 크기, 비율, 고유 색상, 소재, 질감, 위치와 간격, 로고, 패키지 문구, 배경과 소품, 촬영 거리, 구도와 카메라 앵글을 유지해주세요. ${subjectDetails.ko} 조명과 그림자만 ${style.koreanName} 스타일로 변경해주세요. ${style.shortDescriptionKo} 새 피사체, 소품 또는 광원을 화면에 추가하지 말고 사실적인 사진으로 제작해주세요. ${aspect}`;
    },
    pro(style, aspect) {
      return `첨부한 사진을 마스터 레퍼런스로 사용해주세요.

피사체의 형태, 크기, 비율, 고유 색상, 소재, 질감, 위치, 피사체 사이 간격, 로고, 패키지 문구, 배경, 소품, 촬영 거리, 구도 및 카메라 앵글을 최대한 동일하게 유지해주세요.

${subjectDetails.ko}

피사체를 재디자인하지 말고 조명과 그림자만 변경해주세요.

적용할 조명: ${style.koreanName}

조명 연출:
${style.detailedPromptKo}

빛의 방향, 강도, 색온도, 확산 정도, 반사광, 하이라이트와 그림자를 사실적으로 표현해주세요. 화면에 새로운 피사체, 소품 또는 광원을 추가하지 마세요. 실제 상업용 사진 스튜디오에서 촬영한 듯한 사진으로 제작해주세요.

${aspect}`;
    },
    aspect: ratio => `${ratio} 비율의 이미지 한 장으로 제작해주세요. 피사체를 자르거나 늘리지 말고 배경 여백과 프레이밍을 자연스럽게 조정해주세요.`,
  },
  en: {
    basic(style, aspect) {
      return `Use the uploaded photograph as the reference. Preserve the original subject shape, size, proportions, inherent colors, materials, textures, placement, spacing, branding, packaging text, background, props, camera distance, composition, and camera angle. ${subjectDetails.en} Modify only the lighting and shadows to match ${style.englishName}. ${style.shortDescriptionEn} Add no subjects, props or visible lights. Create a realistic studio photograph. ${aspect}`;
    },
    pro(style, aspect) {
      return `Use the uploaded photograph as the master reference.

Preserve the original subject shape, size, proportions, inherent colors, materials, textures, placement, spacing, branding, packaging text, background, props, camera distance, composition, and camera angle as accurately as possible.

${subjectDetails.en}

Do not redesign the subject. Modify only the lighting and shadows.

Lighting style: ${style.englishName}

Lighting direction:
${style.detailedPromptEn}

Adjust direction, intensity, color temperature, diffusion, reflections, highlights, and shadows to match the selected style. Introduce no new subjects, props or visible lights. Create a realistic professional studio photograph.

${aspect}`;
    },
    aspect: ratio => `Create one ${ratio} image. Adjust the background margins and framing naturally without cropping or stretching the subject.`,
  },
};

export function generatePrompt(style, { type, language, ratio }) {
  if (!style || !RATIOS.includes(ratio) || !['ko', 'en'].includes(language) || !['basic', 'pro'].includes(type)) {
    throw new Error('Invalid prompt options.');
  }
  const template = templates[language];
  const prompt = template[type](style, ratio === 'original' ? original[language] : template.aspect(ratio));
  const constraint = style.constraints?.[language];
  return constraint ? prompt + ' ' + constraint : prompt;
}
