import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

export interface ProductIdeaGeneration {
  name: string;
  pitch: string;
  painPoint: string;
  targetAudience: string;
  category: string;
}

export interface IdeaScore {
  score: number; // 0-100
  painLevel: number; // 0-100
  willingnessToPay: number; // 0-100
  competition: number; // 0-100
  tam: number; // 0-100 (Total Addressable Market potential)
  reasoning: string;
}

type LLMProvider = 'openai' | 'gemini';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private openai: OpenAI | null = null;
  private gemini: GoogleGenerativeAI | null = null;
  private provider: LLMProvider;

  constructor(private configService: ConfigService) {
    this.provider = (this.configService.get('LLM_PROVIDER') || 'gemini') as LLMProvider;

    if (this.provider === 'openai') {
      const apiKey = this.configService.get('OPENAI_API_KEY');
      if (apiKey) {
        this.openai = new OpenAI({ apiKey });
        this.logger.log('Using OpenAI as LLM provider');
      } else {
        this.logger.warn('OpenAI API key not found, falling back to Gemini');
        this.provider = 'gemini';
      }
    }

    if (this.provider === 'gemini') {
      const apiKey = this.configService.get('GEMINI_API_KEY');
      if (apiKey) {
        this.gemini = new GoogleGenerativeAI(apiKey);
        this.logger.log('Using Google Gemini as LLM provider');
      } else {
        throw new Error('No LLM API key configured. Please set GEMINI_API_KEY or OPENAI_API_KEY');
      }
    }
  }

  async generateProductIdea(
    postTitle: string,
    postContent: string,
    subreddit: string,
    targetCategory?: string,
  ): Promise<ProductIdeaGeneration> {
    const prompt = this.buildIdeaGenerationPrompt(postTitle, postContent, subreddit, targetCategory);

    try {
      if (this.provider === 'gemini' && this.gemini) {
        return await this.generateWithGemini(prompt);
      } else if (this.provider === 'openai' && this.openai) {
        return await this.generateWithOpenAI(prompt);
      }
      throw new Error('No LLM provider configured');
    } catch (error) {
      this.logger.error('Error generating product idea:', error);
      throw error;
    }
  }

  private async generateWithOpenAI(prompt: string): Promise<ProductIdeaGeneration> {
    const completion = await this.openai!.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a product strategy expert who analyzes discussions to identify product opportunities.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }
    return JSON.parse(content);
  }

  private async generateWithGemini(prompt: string): Promise<ProductIdeaGeneration> {
    const model = this.gemini!.getGenerativeModel({
      model: 'gemini-2.5-flash',
    });

    const systemPrompt = 'You are a product strategy expert who analyzes discussions to identify product opportunities.';
    const fullPrompt = `${systemPrompt}\n\n${prompt}\n\nIMPORTANT: You must respond with valid JSON only, no markdown formatting or code blocks.`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.7,
      },
    });

    const response = result.response;
    const text = response.text();

    if (!text || text.trim() === '' || text.trim() === 'null') {
      this.logger.error('Empty or null response from Gemini');
      throw new Error('Empty or null response from Gemini');
    }

    // Clean up response (remove markdown code blocks if present)
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    try {
      return JSON.parse(cleanText);
    } catch (error) {
      this.logger.error(`Failed to parse Gemini response. Raw text: ${text.substring(0, 200)}`);
      this.logger.error(`Cleaned text: ${cleanText.substring(0, 200)}`);
      throw new Error(`Invalid JSON response from Gemini: ${error.message}`);
    }
  }

  async scoreProductIdea(idea: ProductIdeaGeneration): Promise<IdeaScore> {
    const prompt = this.buildScoringPrompt(idea);

    try {
      let result: any;

      if (this.provider === 'gemini' && this.gemini) {
        result = await this.scoreWithGemini(prompt);
      } else if (this.provider === 'openai' && this.openai) {
        result = await this.scoreWithOpenAI(prompt);
      } else {
        throw new Error('No LLM provider configured');
      }

      // Calculate overall score
      const overallScore = Math.round(
        (result.painLevel * 0.35 +
          result.willingnessToPay * 0.3 +
          (100 - result.competition) * 0.2 +
          result.tam * 0.15),
      );

      return {
        score: overallScore,
        painLevel: result.painLevel,
        willingnessToPay: result.willingnessToPay,
        competition: result.competition,
        tam: result.tam,
        reasoning: result.reasoning,
      };
    } catch (error) {
      this.logger.error('Error scoring product idea:', error);
      throw error;
    }
  }

  private async scoreWithOpenAI(prompt: string): Promise<any> {
    const completion = await this.openai!.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content:
            'You are a startup advisor who evaluates product ideas based on market potential.',
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0].message.content;
    if (!content) {
      throw new Error('No content received from OpenAI');
    }
    return JSON.parse(content);
  }

  private async scoreWithGemini(prompt: string): Promise<any> {
    const model = this.gemini!.getGenerativeModel({
      model: 'gemini-2.5-flash',
    });

    const systemPrompt = 'You are a startup advisor who evaluates product ideas based on market potential.';
    const fullPrompt = `${systemPrompt}\n\n${prompt}\n\nIMPORTANT: You must respond with valid JSON only, no markdown formatting or code blocks.`;

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
      generationConfig: {
        temperature: 0.3,
      },
    });

    const response = result.response;
    const text = response.text();

    if (!text || text.trim() === '' || text.trim() === 'null') {
      this.logger.error('Empty or null response from Gemini during scoring');
      throw new Error('Empty or null response from Gemini during scoring');
    }

    // Clean up response (remove markdown code blocks if present)
    const cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    try {
      return JSON.parse(cleanText);
    } catch (error) {
      this.logger.error(`Failed to parse Gemini scoring response. Raw text: ${text.substring(0, 200)}`);
      this.logger.error(`Cleaned text: ${cleanText.substring(0, 200)}`);
      throw new Error(`Invalid JSON response from Gemini during scoring: ${error.message}`);
    }
  }

  private buildIdeaGenerationPrompt(
    title: string,
    content: string,
    subreddit: string,
    targetCategory?: string,
  ): string {
    const categoryGuidance = targetCategory
      ? `\n\nIMPORTANT: The product idea MUST be in the "${targetCategory}" category. Frame the solution specifically for this domain even if the original post isn't explicitly about it. The "category" field must be set to "${targetCategory}".`
      : '';

    return `
Analyze the following Reddit post from r/${subreddit} and generate a product idea that could solve the problem or address the need discussed.

POST TITLE: ${title}
POST CONTENT: ${content}
${categoryGuidance}

Generate a product idea in JSON format with the following structure:
{
  "name": "A catchy 2-4 word product name",
  "pitch": "A concise 1-2 sentence elevator pitch",
  "painPoint": "The specific pain point or problem being addressed",
  "targetAudience": "Who would use this product",
  "category": "One of: devtools, health, education, finance, productivity, marketing, design, general"
}

Focus on practical, actionable product ideas that could realistically be built as a SaaS or digital product.
`.trim();
  }

  private buildScoringPrompt(idea: ProductIdeaGeneration): string {
    return `
Evaluate the following product idea and provide a viability score:

PRODUCT: ${idea.name}
PITCH: ${idea.pitch}
PAIN POINT: ${idea.painPoint}
TARGET AUDIENCE: ${idea.targetAudience}
CATEGORY: ${idea.category}

Provide scores (0-100) for each criterion in JSON format:
{
  "painLevel": <0-100, how severe is the pain point>,
  "willingnessToPay": <0-100, likelihood that people would pay for this solution>,
  "competition": <0-100, how competitive is the market (higher = more competition)>,
  "tam": <0-100, total addressable market potential>,
  "reasoning": "2-3 sentence explanation of the overall assessment"
}

Be realistic and critical in your assessment.
`.trim();
  }
}
