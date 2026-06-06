import OpenAI from 'openai';

interface StickerIdea {
  caption: string;
  emotion: string;
  pose: string;
  prompt: string;
}

interface ProjectBreakdown {
  characterSeed: {
    description: string;
    artStyle: string;
    basePromptModifiers: string;
    colors: string[];
    outfit: string;
  };
  stickers: StickerIdea[];
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'mock-key',
});

function isOpenAiConfigured() {
  const key = process.env.OPENAI_API_KEY;
  return key && !key.includes('mock-openai');
}

function isReplicateConfigured() {
  const token = process.env.REPLICATE_API_TOKEN;
  return token && !token.includes('mock-replicate');
}

/**
 * Expands a concept into a character description and multiple sticker details
 */
export async function generateProjectBreakdown(
  concept: string,
  style: string,
  mood: string,
  language: string = 'th',
  count: number = 40
): Promise<ProjectBreakdown> {
  if (!isOpenAiConfigured()) {
    return generateMockBreakdown(concept, style, mood, language, count);
  }

  try {
    const prompt = `
      You are an expert LINE Sticker creator and art director.
      I need you to generate a LINE sticker pack concept breakdown based on the following input:
      - Concept: "${concept}"
      - Art Style: "${style}"
      - General Mood: "${mood}"
      - Output Language: "${language === 'th' ? 'Thai' : language === 'ja' ? 'Japanese' : 'English'}"
      - Sticker Count: ${count}

      To make the sticker pack look professional, you must enforce character consistency:
      1. First, create a "Character Seed" which describes the character design, outfit, hair, colors, and specific visual traits.
      2. Then, generate exactly ${count} individual sticker definitions. Each sticker must feature this EXACT character performing different emotions/poses, with funny/useful captions in the specified language (using local slang/memes if appropriate).

      Respond ONLY with a JSON object in this format:
      {
        "characterSeed": {
          "description": "Visual details of the character's face, body, gender, traits",
          "artStyle": "Specific art style details (e.g. 2D vector graphic, bold outlines, flat color, kawaii sticker)",
          "basePromptModifiers": "A comma-separated string of prompt instructions to prepend to image generation to ensure consistency",
          "colors": ["list of main hex/name colors"],
          "outfit": "Description of clothing/accessories"
        },
        "stickers": [
          {
            "caption": "Text to write on sticker (e.g., 'สวัสดี' or 'หิวข้าว')",
            "emotion": "E.g. happy, crying, angry, sleep",
            "pose": "Description of character action, e.g. waving hand, eating, pointing",
            "prompt": "Specific descriptive prompt for the character doing this action, with transparent white background, vector sticker, clean borders"
          }
        ]
      }
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return result as ProjectBreakdown;
  } catch (error) {
    console.error('OpenAI breakdown failed, using mock generator:', error);
    return generateMockBreakdown(concept, style, mood, language, count);
  }
}

/**
 * Generates an image based on a prompt and consistency parameters using DALL-E or Flux
 */
export async function generateStickerImage(
  prompt: string,
  characterSeed: any,
  model: 'dalle' | 'flux' | 'sdxl' = 'dalle'
): Promise<string> {
  const fullPrompt = `${characterSeed.artStyle}, ${characterSeed.description}, ${characterSeed.outfit}, ${prompt}, vector sticker, isolated white background, 2d, clean outlines, sharp details, high resolution`;

  if (model === 'dalle' && isOpenAiConfigured()) {
    try {
      const response = await openai.images.generate({
        model: 'dall-e-3',
        prompt: fullPrompt,
        n: 1,
        size: '1024x1024',
        response_format: 'url',
      });
      if (response && response.data && response.data[0]?.url) {
        return response.data[0].url;
      }
    } catch (e) {
      console.error('DALL-E generation failed:', e);
    }
  }

  if ((model === 'flux' || model === 'sdxl') && isReplicateConfigured()) {
    try {
      const modelIdentifier = model === 'flux' 
        ? 'black-forest-labs/flux-schnell' 
        : 'stability-ai/sdxl:39ed7e0e4e13d0d812f0534cd29b9499542b96b76a055c39e8d1c5367d18c349';

      const response = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          version: modelIdentifier.split(':')[1] || undefined,
          model: modelIdentifier.includes('/') ? modelIdentifier : undefined,
          input: {
            prompt: fullPrompt,
            num_outputs: 1,
            aspect_ratio: '1:1',
            output_format: 'png',
          },
        }),
      });

      const prediction = await response.json();
      
      // Poll prediction status
      let status = prediction.status;
      let getUrl = prediction.urls.get;
      let currentResult = prediction;
      
      while (status !== 'succeeded' && status !== 'failed') {
        await new Promise(resolve => setTimeout(resolve, 1500));
        const checkResponse = await fetch(getUrl, {
          headers: { 'Authorization': `Token ${process.env.REPLICATE_API_TOKEN}` },
        });
        currentResult = await checkResponse.json();
        status = currentResult.status;
      }

      if (status === 'succeeded' && currentResult.output?.[0]) {
        return currentResult.output[0];
      }
    } catch (e) {
      console.error('Replicate generation failed:', e);
    }
  }

  // Fallback / Mock Image Generator (returns curated public cartoon image urls or high quality vector assets)
  return getMockStickerImage(prompt);
}

/**
 * High-quality mock prompt breakdowns
 */
function generateMockBreakdown(
  concept: string,
  style: string,
  mood: string,
  language: string,
  count: number
): ProjectBreakdown {
  const isThai = language === 'th';
  
  // Dynamic mock templates based on user concepts
  const mockCaptions = isThai 
    ? ['สวัสดีค้าบ', 'สู้ๆนะ', 'รวยๆ เฮงๆ', 'โอเคเลย', 'ง่วงนอนมาก', 'ขอบคุณน้า', 'รักเลย', 'ร้องไห้หนักมาก', 'หิววว', 'ไปเที่ยวกัน', 'คิ้วท์ๆ', 'งอนแล้ว', 'บับบาย', 'ฝันดีนะ', 'ปังมาก', 'กอดหน่อย', 'อุ๊ย!', 'ใจเย็นๆ', 'ฟินสุดๆ', 'เขินเลย']
    : ['Hello!', 'Keep Fighting!', 'Stay Rich!', 'Okay!', 'So Sleepy', 'Thank You!', 'Love You!', 'Crying Hard', 'Hungry', 'Let\'s Go!', 'Cute!', 'Pouty', 'Goodbye', 'Good Night', 'Fabulous!', 'Gimme Hug', 'Oops!', 'Calm Down', 'Delicious', 'Blushing'];

  const emotions = ['happy', 'motivated', 'blessed', 'agree', 'sleepy', 'grateful', 'loving', 'sad', 'hungry', 'excited', 'cute', 'angry', 'bye', 'peaceful', 'celebratory', 'affectionate', 'surprised', 'calm', 'satisfied', 'shy'];
  const poses = ['waving hand', 'fist pump', 'holding money bag', 'thumbs up', 'rubbing eyes', 'bowing', 'making a heart shape', 'wiping tears', 'holding fork and spoon', 'jumping up', 'posing cute', 'arms crossed', 'waving goodbye', 'sleeping under blanket', 'throwing confetti', 'spreading arms', 'covering mouth', 'deep breathing', 'rubbing stomach', 'hiding face'];

  const characterDesc = `A cute, cartoon-styled character representing the concept: "${concept}" with ${mood} expressions, wearing theme-appropriate attire in a beautiful color scheme.`;

  const stickers: StickerIdea[] = [];
  for (let i = 0; i < count; i++) {
    const idx = i % mockCaptions.length;
    const loopNum = Math.floor(i / mockCaptions.length);
    const caption = mockCaptions[idx] + (loopNum > 0 ? ` ${loopNum + 1}` : '');
    const emotion = emotions[idx];
    const pose = poses[idx];
    
    stickers.push({
      caption,
      emotion,
      pose,
      prompt: `${concept} with ${emotion} emotion, ${pose} pose, looking directly at the camera, large expressive eyes, detailed face`,
    });
  }

  return {
    characterSeed: {
      description: characterDesc,
      artStyle: `LINE Sticker style, vector illustration, bold clean black outlines, ${style} aesthetic, high contrast`,
      basePromptModifiers: `${style}, vector art, sticker, white border, clean background`,
      colors: ['#FF6B6B', '#4ECDC4', '#FFE66D'],
      outfit: 'Standard cozy casual outfit matching the color theme',
    },
    stickers,
  };
}

/**
 * Returns a high-quality, pre-defined mock sticker image using cute placeholder avatars or color boxes
 */
function getMockStickerImage(prompt: string): string {
  // Use adorable SVG or placeholder images that look like actual stickers
  const hash = Math.abs(prompt.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0));
  const id = (hash % 70) + 1;
  // Use Dicebear or other high quality avatar/illustration engines to serve nice images for demo
  return `https://api.dicebear.com/7.x/bottts/svg?seed=sticker-${id}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc`;
}
