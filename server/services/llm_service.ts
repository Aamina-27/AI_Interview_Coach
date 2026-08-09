/**
 * AI Interview Coach - LLM Service
 * Handles AI question generation, answer evaluation with structured JSON, and follow-ups.
 */
import { GoogleGenAI, Type } from '@google/genai';
import { CONFIG } from '../config';
import { EvaluationResult, InterviewConfig, NextAction, QuestionRecord } from '../../src/types';

export class LLMService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    if (CONFIG.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({
        apiKey: CONFIG.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }

  private getClient(): GoogleGenAI {
    if (!this.ai) {
      if (process.env.GEMINI_API_KEY) {
        this.ai = new GoogleGenAI({
          apiKey: process.env.GEMINI_API_KEY,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } else {
        throw new Error('GEMINI_API_KEY is missing in environment');
      }
    }
    return this.ai;
  }

  /**
   * Generates a new technical interview question.
   */
  async generateQuestion(
    config: InterviewConfig,
    questionNumber: number,
    previousQuestions: QuestionRecord[]
  ): Promise<string> {
    const client = this.getClient();

    const focusStr = config.focusAreas && config.focusAreas.length > 0
      ? `Focus areas: ${config.focusAreas.join(', ')}.`
      : '';

    const recentContext = previousQuestions.slice(-CONFIG.MAX_SLIDING_WINDOW_EXCHANGES)
      ? previousQuestions
          .slice(-CONFIG.MAX_SLIDING_WINDOW_EXCHANGES)
          .map(q => `Q: ${q.questionText}\nA: ${q.answerTranscript || '[No answer]'}`)
          .join('\n\n')
      : '';

    const systemPrompt = `You are a world-class senior technical interviewer interviewing a candidate for a ${config.role} position (${config.experienceLevel} level).
Interview type: ${config.interviewType}.
Total questions planned: ${config.totalQuestions}.
${focusStr}

Your task:
Generate Question #${questionNumber} out of ${config.totalQuestions}.
The question MUST be realistic, clear, direct, and targeted specifically for a ${config.experienceLevel} ${config.role}.
Do NOT ask multi-part giant questions; ask ONE focused, thought-provoking question that tests actual conceptual understanding, problem-solving, or engineering trade-offs.
Do NOT repeat topics already covered in previous questions.
Return ONLY the clear question text to be spoken to the candidate. No commentary or markdown surrounding it.`;

    const userPrompt = recentContext
      ? `Previous interview context:\n${recentContext}\n\nGenerate Question #${questionNumber}:`
      : `Generate initial Question #1 for ${config.role} (${config.experienceLevel}):`;

    try {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      const question = response.text ? response.text.trim().replace(/^["']|["']$/g, '') : '';
      if (question && question.length > 10) {
        return question;
      }
    } catch (err) {
      console.error('Error generating question with LLM:', err);
    }

    // Fallback standard questions if API fails
    return this.getFallbackQuestion(config, questionNumber);
  }

  /**
   * Generates a targeted follow-up question when candidate answer needs clarification/probing.
   */
  async generateFollowUp(
    config: InterviewConfig,
    currentQuestion: string,
    candidateAnswer: string
  ): Promise<string> {
    const client = this.getClient();

    const systemPrompt = `You are a senior technical interviewer conducting a ${config.role} interview.
The candidate was asked: "${currentQuestion}"
Their answer was: "${candidateAnswer}"

Generate a single concise, polite, but rigorous follow-up question probing specific gaps, implementation details, or requesting clarification on what they just said.
Keep it direct and conversational so it can be spoken out loud. Do NOT output commentary or labels.`;

    try {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: 'Generate follow-up question:',
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.6,
        },
      });

      const text = response.text ? response.text.trim().replace(/^["']|["']$/g, '') : '';
      if (text) return text;
    } catch (err) {
      console.error('Error generating follow up:', err);
    }

    return `Could you elaborate further on how you would implement or handle edge cases for that?`;
  }

  /**
   * Evaluates candidate answer with evidence-based scoring and structured JSON output.
   */
  async evaluateAnswer(
    config: InterviewConfig,
    questionText: string,
    answerTranscript: string,
    isLastQuestion: boolean
  ): Promise<EvaluationResult> {
    const client = this.getClient();

    const systemInstruction = `You are an expert technical interviewer evaluating a candidate's spoken response.
Role: ${config.role} (${config.experienceLevel} level).

CRITICAL EVALUATION RULES:
1. Do NOT invent claims about the candidate's answer. Quote or reference concepts actually present in their answer.
2. Penalize technically incorrect or misleading statements.
3. Do NOT give high technical scores to vague or hand-wavy answers.
4. Distinguish relevance (did they answer what was asked?) from correctness (is what they said accurate?).
5. Clarity score is 1 (unclear/rambling), 2 (mostly clear), or 3 (exceptionally clear and structured).
6. Technical Depth score is 1 (superficial/wrong), 2 (adequate), or 3 (deep/mastery).
7. Relevance score is 1 (off-topic), 2 (partially addresses prompt), or 3 (directly answers prompt).
8. Overall score is 1-10 based on total response quality.
9. Decide next_action:
   - "follow_up": if answer is incomplete, slightly wrong, or has an interesting point worth probing (only if not last question).
   - "next_question": if answer is sufficient and we should move to a new topic.
   - "end_interview": if this was the last question or interview should wrap up.

${isLastQuestion ? 'Note: This is the LAST question of the interview. Set next_action to "end_interview".' : ''}`;

    const prompt = `Question Asked: "${questionText}"
Candidate's Spoken Answer: "${answerTranscript}"

Evaluate this answer adhering strictly to the scoring rules and output the structured JSON.`;

    let attempts = 0;
    const maxAttempts = 3;

    while (attempts < maxAttempts) {
      attempts++;
      try {
        const response = await client.models.generateContent({
          model: CONFIG.DEFAULT_MODEL,
          contents: prompt,
          config: {
            systemInstruction,
            temperature: 0.3,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                clarity: { type: Type.INTEGER, description: '1 to 3 score' },
                technical_depth: { type: Type.INTEGER, description: '1 to 3 score' },
                relevance: { type: Type.INTEGER, description: '1 to 3 score' },
                overall: { type: Type.INTEGER, description: '1 to 10 score' },
                strengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of specific strengths demonstrated',
                },
                weaknesses: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: 'List of specific areas to improve or mistakes made',
                },
                feedback: {
                  type: Type.STRING,
                  description: 'Detailed constructive feedback citing exact parts of the answer',
                },
                suggested_improvement: {
                  type: Type.STRING,
                  description: 'An example ideal response or key missing points',
                },
                next_action: {
                  type: Type.STRING,
                  description: '"follow_up", "next_question", or "end_interview"',
                },
              },
              required: [
                'clarity',
                'technical_depth',
                'relevance',
                'overall',
                'strengths',
                'weaknesses',
                'feedback',
                'suggested_improvement',
                'next_action',
              ],
            },
          },
        });

        const rawText = response.text || '';
        const parsed = JSON.parse(rawText) as EvaluationResult;

        // Validate values
        if (
          typeof parsed.clarity === 'number' &&
          typeof parsed.technical_depth === 'number' &&
          typeof parsed.relevance === 'number' &&
          typeof parsed.overall === 'number' &&
          Array.isArray(parsed.strengths) &&
          Array.isArray(parsed.weaknesses) &&
          typeof parsed.feedback === 'string'
        ) {
          // Normalize scores to valid bounds
          parsed.clarity = Math.max(1, Math.min(3, Math.round(parsed.clarity)));
          parsed.technical_depth = Math.max(1, Math.min(3, Math.round(parsed.technical_depth)));
          parsed.relevance = Math.max(1, Math.min(3, Math.round(parsed.relevance)));
          parsed.overall = Math.max(1, Math.min(10, Math.round(parsed.overall)));

          if (isLastQuestion) {
            parsed.next_action = 'end_interview';
          } else if (!['follow_up', 'next_question', 'end_interview'].includes(parsed.next_action)) {
            parsed.next_action = 'next_question';
          }

          return parsed;
        }
      } catch (err) {
        console.warn(`Evaluation attempt ${attempts} failed, retrying...`, err);
      }
    }

    // Controlled fallback evaluation if retry attempts fail
    return this.getFallbackEvaluation(answerTranscript, isLastQuestion);
  }

  private getFallbackQuestion(config: InterviewConfig, questionNumber: number): string {
    const roleQuestions: Record<string, string[]> = {
      'Java Backend Developer': [
        'Can you explain the difference between an Interface and an Abstract Class in Java, and when you would choose one over the other?',
        'How does Java memory management work, specifically comparing the Heap and Stack space?',
        'What are the Garbage Collection algorithms in Java and how do they avoid memory leaks?',
        'How do HashMap operations handle collisions internally in Java 8 and later?',
        'What is Spring Boot dependency injection and how does @Autowired resolve beans?',
      ],
      'Python Developer': [
        'How do Python GIL (Global Interpreter Lock) and threading differ from multiprocessing?',
        'Can you explain Python decorators and how to pass arguments to a custom decorator?',
        'What is the difference between shallow copy and deep copy in Python with code examples?',
        'How do generators and the yield statement optimize memory in large data processing?',
        'Explain list comprehensions vs generator expressions in terms of performance and memory.',
      ],
      'Full Stack Developer': [
        'How does the Event Loop work in JavaScript/Node.js, and how are Microtasks processed vs Macrotasks?',
        'What are the key differences between REST APIs and GraphQL for web applications?',
        'How do state management and reconciliation work in modern React 18+?',
        'How would you prevent CSRF and XSS security vulnerabilities in a full-stack web application?',
        'Explain how indexing in relational databases improves read query performance.',
      ],
    };

    const questionsList = roleQuestions[config.role] || [
      'Can you describe a challenging technical architecture problem you solved recently and your approach?',
      'How do you handle error handling, logging, and monitoring in modern distributed applications?',
      'What are SOLID principles in software engineering and can you give a concrete example of one?',
    ];

    const idx = (questionNumber - 1) % questionsList.length;
    return questionsList[idx];
  }

  private getFallbackEvaluation(answerTranscript: string, isLastQuestion: boolean): EvaluationResult {
    const hasLength = answerTranscript.trim().length > 30;
    return {
      clarity: hasLength ? 2 : 1,
      technical_depth: hasLength ? 2 : 1,
      relevance: hasLength ? 2 : 1,
      overall: hasLength ? 6 : 3,
      strengths: hasLength ? ['Provided a clear verbal answer'] : ['Attempted to answer'],
      weaknesses: hasLength ? ['Could elaborate with more specific technical details'] : ['Answer was very brief'],
      feedback: hasLength
        ? 'Your response was clear and addressed the main question, though adding concrete implementation examples would strengthen your technical depth.'
        : 'The response was too concise. In technical interviews, aim to provide context, trade-offs, and examples.',
      suggested_improvement: 'State the core definition first, mention 1-2 real-world use cases, and conclude with performance or architectural trade-offs.',
      next_action: isLastQuestion ? 'end_interview' : 'next_question',
    };
  }
}

export const llmService = new LLMService();
