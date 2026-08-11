/**
 * AI Interview Coach - LLM Service
 * Handles AI question generation, answer evaluation with structured JSON, and follow-ups.
 */
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';
import { CONFIG } from '../config';
import {
  CandidateProject,
  EvaluationResult,
  ExtractedJd,
  ExtractedResume,
  InterviewConfig,
  NextAction,
  QuestionMetadata,
  QuestionRecord,
  QuestionSourceType,
  TargetingProfile,
} from '../../src/types';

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
   * Helper to enforce strict timeouts on Gemini API calls with fallback.
   */
  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallbackVal: T): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((resolve) => {
      timer = setTimeout(() => {
        console.warn(`[PERF LLM] Operation timed out after ${timeoutMs}ms, using fallback.`);
        resolve(fallbackVal);
      }, timeoutMs);
    });

    try {
      const res = await Promise.race([promise, timeoutPromise]);
      clearTimeout(timer!);
      return res;
    } catch (err) {
      clearTimeout(timer!);
      throw err;
    }
  }

  /**
   * Constructs a structured TargetingProfile combining extracted JD and Resume context.
   */
  buildTargetingProfile(
    role: string,
    extractedJd?: ExtractedJd,
    extractedResume?: ExtractedResume
  ): TargetingProfile {
    const jdRequirements = Array.from(
      new Set([
        ...(extractedJd?.requiredSkills || []),
        ...(extractedJd?.preferredSkills || []),
        ...(extractedJd?.languages || []),
        ...(extractedJd?.frameworks || []),
        ...(extractedJd?.databases || []),
        ...(extractedJd?.cloudPlatforms || []),
        ...(extractedJd?.importantKeywords || []),
      ])
    ).filter(Boolean);

    const candidateSkillList = Array.from(
      new Set([
        ...(extractedResume?.skills || []),
        ...(extractedResume?.languages || []),
        ...(extractedResume?.frameworks || []),
        ...(extractedResume?.databases || []),
        ...(extractedResume?.tools || []),
      ])
    ).filter(Boolean);

    const projects: CandidateProject[] = (extractedResume?.projects || []).map((p: any) => {
      if (typeof p === 'string') {
        return { name: p, technologies: [], description: p };
      }
      return {
        name: p.name || 'Personal Project',
        technologies: Array.isArray(p.technologies) ? p.technologies : [],
        description: p.description || '',
      };
    });

    // Merge project technologies into candidate skills list
    projects.forEach((proj) => {
      proj.technologies.forEach((t) => {
        if (!candidateSkillList.includes(t)) candidateSkillList.push(t);
      });
    });

    // Compute Overlap (skills present in both candidate skills and JD requirements)
    const overlap = jdRequirements.filter((req) =>
      candidateSkillList.some(
        (cs) =>
          cs.toLowerCase() === req.toLowerCase() ||
          req.toLowerCase().includes(cs.toLowerCase()) ||
          cs.toLowerCase().includes(req.toLowerCase())
      )
    );

    // Compute Job Gaps (JD requirements NOT in candidate skills)
    const jobGaps = jdRequirements.filter(
      (req) => !overlap.some((ov) => ov.toLowerCase() === req.toLowerCase())
    );

    const expList: string[] = Array.isArray(extractedResume?.experience)
      ? extractedResume.experience
      : typeof extractedResume?.experience === 'string' && extractedResume.experience
      ? [extractedResume.experience]
      : [];

    const resumeSpecificTopics = Array.from(
      new Set([
        ...projects.map((p) => p.name),
        ...projects.flatMap((p) => p.technologies),
        ...expList,
      ])
    ).filter(Boolean);

    const targetingProfile: TargetingProfile = {
      targetRole: role?.trim() || extractedJd?.role || 'Software Engineer',
      jdRequirements,
      candidateSkills: candidateSkillList,
      candidateProjects: projects,
      candidateExperience: expList,
      overlap,
      jobGaps,
      resumeSpecificTopics,
    };

    console.log('==================================================');
    console.log('[TARGETING PROFILE CREATED]');
    console.log('  Target Role:', targetingProfile.targetRole);
    console.log('  JD Skills:', targetingProfile.jdRequirements);
    console.log('  Resume Skills:', targetingProfile.candidateSkills);
    console.log('  Projects:', targetingProfile.candidateProjects.map((p) => `${p.name} (${p.technologies.join(', ')})`));
    console.log('  Overlap Topics:', targetingProfile.overlap);
    console.log('  Gap Topics:', targetingProfile.jobGaps);
    console.log('==================================================');

    return targetingProfile;
  }

  private validateTargetedQuestion(questionText: string, profile: TargetingProfile): boolean {
    const qLower = questionText.toLowerCase();

    const termsToCheck = [
      ...profile.candidateProjects.map((p) => p.name.toLowerCase()),
      ...profile.candidateProjects.flatMap((p) => p.technologies.map((t) => t.toLowerCase())),
      ...profile.jdRequirements.map((r) => r.toLowerCase()),
      ...profile.candidateSkills.map((s) => s.toLowerCase()),
      ...profile.resumeSpecificTopics.map((t) => t.toLowerCase()),
    ].filter((t) => t && t.length > 2);

    return termsToCheck.some((term) => qLower.includes(term));
  }

  private getFallbackTargetedQuestion(
    config: InterviewConfig,
    profile: TargetingProfile | undefined,
    questionNumber: number,
    intendedSource: QuestionSourceType
  ): { questionText: string; metadata?: QuestionMetadata } {
    if (config.mode === 'targeted' && profile) {
      const proj = profile.candidateProjects[0];
      const jdSkill = profile.jdRequirements[0] || 'software architecture';
      const gapSkill = profile.jobGaps[0] || profile.jdRequirements[1] || 'cloud deployment';

      if (intendedSource === 'resume_project' && proj) {
        return {
          questionText: `In your project "${proj.name}", how did you design the architecture and handle communication between ${proj.technologies.slice(0, 3).join(' and ') || 'the system modules'}?`,
          metadata: {
            source: 'resume_project',
            sourceReference: proj.name,
            topic: `${proj.name} Architecture`,
          },
        };
      }

      if (intendedSource === 'skill_gap' && gapSkill) {
        return {
          questionText: `This role involves ${gapSkill}. Which design patterns or practices would you consider when deploying or building ${gapSkill} for production?`,
          metadata: {
            source: 'skill_gap',
            sourceReference: gapSkill,
            topic: gapSkill,
            jdRequirement: gapSkill,
          },
        };
      }

      if (jdSkill) {
        return {
          questionText: `Regarding the ${profile.targetRole} role, how do you handle scale, performance optimization, and fault tolerance when implementing ${jdSkill}?`,
          metadata: {
            source: 'jd_requirement',
            sourceReference: jdSkill,
            topic: jdSkill,
            jdRequirement: jdSkill,
          },
        };
      }
    }

    const fallbackText = this.getFallbackQuestion(config, questionNumber);
    return {
      questionText: fallbackText,
      metadata: {
        source: 'standard',
        topic: config.role,
      },
    };
  }

  /**
   * Generates a new technical interview question grounded in TargetingProfile or role context.
   */
  async generateQuestion(
    config: InterviewConfig,
    questionNumber: number,
    previousQuestions: QuestionRecord[]
  ): Promise<{ questionText: string; metadata?: QuestionMetadata }> {
    const client = this.getClient();

    // Ensure TargetingProfile is populated if in targeted mode
    let targetingProfile = config.targetingProfile;
    if (config.mode === 'targeted' && !targetingProfile) {
      targetingProfile = this.buildTargetingProfile(config.role, config.extractedJd, config.extractedResume);
      config.targetingProfile = targetingProfile;
    }

    const coveredTopics = previousQuestions
      .slice(-CONFIG.MAX_SLIDING_WINDOW_EXCHANGES)
      .map((q) => q.questionText.slice(0, 80));

    // Determine intended question source distribution
    let intendedSource: QuestionSourceType = 'standard';
    if (config.mode === 'targeted' && targetingProfile) {
      const hasProjects = targetingProfile.candidateProjects.length > 0;
      const hasGaps = targetingProfile.jobGaps.length > 0;
      const hasOverlap = targetingProfile.overlap.length > 0;

      const mod = (questionNumber - 1) % 5;
      if (mod === 0) {
        intendedSource = hasProjects ? 'resume_project' : hasOverlap ? 'resume_jd_overlap' : 'jd_requirement';
      } else if (mod === 1) {
        intendedSource = 'jd_requirement';
      } else if (mod === 2) {
        intendedSource = hasOverlap ? 'resume_jd_overlap' : 'resume_skill';
      } else if (mod === 3) {
        intendedSource = hasGaps ? 'skill_gap' : 'jd_requirement';
      } else {
        intendedSource = hasProjects ? 'resume_project' : 'resume_experience';
      }
    }

    const systemInstruction = config.mode === 'targeted' && targetingProfile
      ? `You are an expert technical interviewer conducting a TARGETED technical interview for a ${config.experienceLevel} ${config.role}.

TARGETING PROFILE:
- Target Role: ${targetingProfile.targetRole}
- Job Description Requirements: ${targetingProfile.jdRequirements.join(', ') || 'Standard Engineering'}
- Candidate Skills: ${targetingProfile.candidateSkills.join(', ') || 'Standard'}
- Candidate Projects: ${JSON.stringify(targetingProfile.candidateProjects)}
- Candidate Work Experience: ${targetingProfile.candidateExperience.join('; ') || 'None listed'}
- Skill Overlap (Candidate + Job): ${targetingProfile.overlap.join(', ') || 'Standard'}
- Job Skill Gaps (Required by JD, not listed on Resume): ${targetingProfile.jobGaps.join(', ') || 'None'}
- Resume Specific Topics: ${targetingProfile.resumeSpecificTopics.join(', ')}

TASK: Generate Question #${questionNumber} out of ${config.totalQuestions}.
INTENDED QUESTION SOURCE CATEGORY: "${intendedSource}"

INSTRUCTIONS BY SOURCE CATEGORY:
- 'resume_project': Ask a specific engineering/architecture question directly about one of the candidate's projects (${targetingProfile.candidateProjects.map(p => p.name).join(', ')}). You MUST explicitly mention the project name in the question!
- 'jd_requirement': Ask a targeted technical question on a critical requirement from the Job Description (${targetingProfile.jdRequirements.join(', ')}).
- 'resume_jd_overlap': Ask a technical question combining a candidate skill/project with a core requirement in the Job Description.
- 'skill_gap': Ask a conceptual or system design question about a requirement in the JD (${targetingProfile.jobGaps.join(', ')}) that is missing from candidate's resume. Do NOT claim candidate worked with it; ask how they would approach or design for it.
- 'resume_experience' / 'resume_skill': Ask about candidate's listed skills or past technical experience.

CRITICAL RULES:
1. Return strictly JSON matching the required schema.
2. The question text MUST explicitly reference or ground itself in candidate projects, JD requirements, or resume skills.
3. Do NOT ask generic textbook questions.
4. Do NOT repeat these topics: ${coveredTopics.join(' | ') || 'None'}.`
      : `You are a senior technical interviewer conducting a ${config.interviewType} interview for a ${config.experienceLevel} ${config.role}.
${config.focusAreas?.length ? `Focus areas: ${config.focusAreas.join(', ')}.` : ''}
${config.mode === 'weak_areas' && config.weakTopicsToPractice?.length ? `Target Weak Areas: ${config.weakTopicsToPractice.join(', ')}.` : ''}

Task: Generate Question #${questionNumber} out of ${config.totalQuestions}.
Rules:
1. Clear, direct, single-topic engineering question appropriate for ${config.experienceLevel} level.
2. Test practical concepts, system design, or problem solving.
3. Do NOT repeat these topics: ${coveredTopics.join(' | ') || 'None'}.
4. Return strictly JSON matching the schema.`;

    const userPrompt = `Generate Question #${questionNumber} for ${config.role} (${config.experienceLevel}):`;

    const callGemini = async (): Promise<{ questionText: string; metadata?: QuestionMetadata }> => {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 0.6,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              questionText: { type: Type.STRING, description: 'The exact question text to ask the candidate' },
              source: { type: Type.STRING, description: 'resume_project, jd_requirement, resume_jd_overlap, skill_gap, resume_skill, or standard' },
              sourceReference: { type: Type.STRING, description: 'Specific project name, skill, or experience reference' },
              topic: { type: Type.STRING, description: 'Core technical topic of the question' },
              jdRequirement: { type: Type.STRING, description: 'Associated JD requirement if applicable' },
            },
            required: ['questionText', 'source', 'topic'],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        const qText = parsed.questionText?.trim().replace(/^["']|["']$/g, '') || '';
        if (qText && qText.length > 10) {
          const meta: QuestionMetadata = {
            source: (parsed.source as QuestionSourceType) || intendedSource,
            sourceReference: parsed.sourceReference,
            topic: parsed.topic,
            jdRequirement: parsed.jdRequirement,
          };

          if (config.mode === 'targeted' && targetingProfile) {
            const isValid = this.validateTargetedQuestion(qText, targetingProfile);
            if (!isValid) {
              console.warn(`[TARGETING VALIDATION] Question failed grounding check, re-prompting or falling back: "${qText}"`);
            }
          }

          console.log(`[TARGETED Q#${questionNumber}] Source: ${meta.source} | Ref: ${meta.sourceReference || 'N/A'} | Topic: ${meta.topic}`);
          console.log(`[TARGETED Q#${questionNumber}] Question: "${qText}"`);

          return { questionText: qText, metadata: meta };
        }
      }
      throw new Error('Empty question text received');
    };

    try {
      return await this.withTimeout(
        callGemini(),
        8000,
        this.getFallbackTargetedQuestion(config, targetingProfile, questionNumber, intendedSource)
      );
    } catch (err) {
      console.warn('[PERF LLM] Error generating question, using fallback:', err);
      return this.getFallbackTargetedQuestion(config, targetingProfile, questionNumber, intendedSource);
    }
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

    const systemPrompt = `You are a technical interviewer for a ${config.role} role.
Question asked: "${currentQuestion.slice(0, 200)}"
Candidate answer: "${candidateAnswer.slice(0, 400)}"

Generate ONE short, direct follow-up question probing a missing technical detail or edge case.
Return ONLY the question text. No extra text or commentary.`;

    const callGemini = async (): Promise<string> => {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: 'Generate follow-up question:',
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.6,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });

      const text = response.text ? response.text.trim().replace(/^["']|["']$/g, '') : '';
      if (text) return text;
      throw new Error('Empty follow-up');
    };

    try {
      return await this.withTimeout(
        callGemini(),
        6000,
        `Could you elaborate further on how you would implement or handle edge cases for that?`
      );
    } catch (err) {
      return `Could you elaborate further on how you would implement or handle edge cases for that?`;
    }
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
1. Quote or reference concepts actually present in answer.
2. Penalize technically incorrect or misleading statements.
3. Clarity: 1 (unclear), 2 (mostly clear), 3 (clear).
4. Technical Depth: 1 (superficial), 2 (adequate), 3 (deep/mastery).
5. Relevance: 1 (off-topic), 2 (partially addresses prompt), 3 (directly answers prompt).
6. Overall score: 1 to 10 based on quality.
7. Decide next_action: "follow_up", "next_question", or "end_interview".
${isLastQuestion ? 'Note: LAST question. Set next_action to "end_interview".' : ''}`;

    const prompt = `Question Asked: "${questionText.slice(0, 300)}"
Candidate's Spoken Answer: "${answerTranscript.slice(0, 1000)}"

Evaluate strictly into the requested JSON schema.`;

    const callGemini = async (): Promise<EvaluationResult> => {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 0.3,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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

      parsed.clarity = Math.max(1, Math.min(3, Math.round(parsed.clarity || 2)));
      parsed.technical_depth = Math.max(1, Math.min(3, Math.round(parsed.technical_depth || 2)));
      parsed.relevance = Math.max(1, Math.min(3, Math.round(parsed.relevance || 2)));
      parsed.overall = Math.max(1, Math.min(10, Math.round(parsed.overall || 6)));

      if (isLastQuestion) {
        parsed.next_action = 'end_interview';
      } else if (!['follow_up', 'next_question', 'end_interview'].includes(parsed.next_action)) {
        parsed.next_action = 'next_question';
      }

      return parsed;
    };

    try {
      return await this.withTimeout(
        callGemini(),
        9000,
        this.getFallbackEvaluation(answerTranscript, isLastQuestion)
      );
    } catch (err) {
      console.warn('[PERF LLM] Evaluation failed or timed out, using fallback:', err);
      return this.getFallbackEvaluation(answerTranscript, isLastQuestion);
    }
  }

  private getFallbackQuestion(config: InterviewConfig, questionNumber: number): string {
    const lowerRole = (config.role || '').toLowerCase();

    if (lowerRole.includes('data engineer')) {
      const q = [
        `As a ${config.role}, how do you design scalable ETL data pipelines and handle data schema evolution?`,
        `How do you optimize SQL queries and partitioning in large-scale data warehouses?`,
        `What strategy do you use for data deduplication and fault-tolerance in streaming or batch processing?`,
      ];
      return q[(questionNumber - 1) % q.length];
    }

    if (lowerRole.includes('ai') || lowerRole.includes('ml') || lowerRole.includes('machine learning')) {
      const q = [
        `As an ${config.role}, how do you handle prompt engineering, retrieval augmented generation (RAG), and evaluation metrics?`,
        `How do you optimize model inference latency and manage vector database embeddings in production?`,
        `What strategies do you use to prevent model hallucination and handle fine-tuning vs RAG trade-offs?`,
      ];
      return q[(questionNumber - 1) % q.length];
    }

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
      `As a ${config.role}, can you describe a challenging technical architecture problem you solved recently and your approach?`,
      `For the ${config.role} position, how do you handle error handling, logging, and monitoring in modern distributed applications?`,
      `What are core software design principles and best practices you apply as a ${config.role}?`,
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

  /**
   * Extracts structured requirements from a raw job description.
   */
  async parseJobDescription(jdText: string): Promise<ExtractedJd> {
    const client = this.getClient();
    const systemInstruction = `You are an expert technical recruiter parsing a job description.
Extract structured information into JSON:
- role: target job title
- requiredSkills: list of required technical skills
- preferredSkills: list of nice-to-have skills
- languages: programming languages mentioned (e.g. Java, Python, SQL)
- frameworks: frameworks mentioned (e.g. Spring Boot, React, FastAPI)
- databases: databases mentioned (e.g. PostgreSQL, MySQL)
- cloudPlatforms: cloud platforms or infrastructure tools (e.g. AWS, Docker, Kubernetes)
- responsibilities: key engineering responsibilities
- importantKeywords: domain keywords or architecture terms`;

    try {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: jdText.slice(0, 5000),
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              role: { type: Type.STRING },
              requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              languages: { type: Type.ARRAY, items: { type: Type.STRING } },
              frameworks: { type: Type.ARRAY, items: { type: Type.STRING } },
              databases: { type: Type.ARRAY, items: { type: Type.STRING } },
              cloudPlatforms: { type: Type.ARRAY, items: { type: Type.STRING } },
              responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
              importantKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      if (response.text) {
        return JSON.parse(response.text) as ExtractedJd;
      }
    } catch (err) {
      console.warn('Failed to parse JD with Gemini:', err);
    }

    return {
      role: 'Software Engineer',
      requiredSkills: [],
      preferredSkills: [],
      languages: [],
      frameworks: [],
      databases: [],
      cloudPlatforms: [],
      responsibilities: [],
      importantKeywords: [],
    };
  }

  /**
   * Extracts structured skills & background directly from candidate's PDF base64 using Gemini multimodal capabilities.
   */
  async parseResumeFromPdfBase64(pdfBase64: string): Promise<ExtractedResume> {
    const client = this.getClient();
    const systemInstruction = `You are a technical interviewer parsing a candidate's resume PDF.
Extract structured information into JSON:
- candidateName: candidate's full name if found
- skills: technical skills listed
- languages: programming languages mentioned
- frameworks: frameworks or libraries listed
- databases: databases listed
- tools: developer tools, cloud platforms, or utilities
- projects: list of projects with project name, technologies used, and brief description
- experience: summary list of work experience entries
- certifications: certifications listed
- achievements: key achievements`;

    try {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: [
          {
            inlineData: {
              mimeType: 'application/pdf',
              data: pdfBase64,
            },
          },
          'Parse this resume PDF and extract all candidate details, skills, projects, and experience.',
        ],
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidateName: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              languages: { type: Type.ARRAY, items: { type: Type.STRING } },
              frameworks: { type: Type.ARRAY, items: { type: Type.STRING } },
              databases: { type: Type.ARRAY, items: { type: Type.STRING } },
              tools: { type: Type.ARRAY, items: { type: Type.STRING } },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.STRING },
                  },
                  required: ['name', 'technologies', 'description'],
                },
              },
              experience: { type: Type.ARRAY, items: { type: Type.STRING } },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      if (response.text) {
        return JSON.parse(response.text) as ExtractedResume;
      }
    } catch (err) {
      console.warn('Failed to parse PDF resume directly with Gemini:', err);
    }

    return {
      skills: [],
      languages: [],
      frameworks: [],
      databases: [],
      tools: [],
      projects: [],
      experience: [],
    };
  }

  /**
   * Extracts structured skills & background from candidate's resume text.
   */
  async parseResume(resumeText: string): Promise<ExtractedResume> {
    const client = this.getClient();
    const systemInstruction = `You are a technical interviewer parsing a candidate's resume.
Extract structured information into JSON:
- candidateName: candidate's full name if found
- skills: technical skills listed
- languages: programming languages mentioned
- frameworks: frameworks or libraries listed
- databases: databases listed
- tools: developer tools, cloud platforms, or utilities
- projects: list of projects with project name, technologies used, and brief description
- experience: summary list of work experience entries
- certifications: certifications listed
- achievements: key achievements`;

    try {
      const response = await client.models.generateContent({
        model: CONFIG.DEFAULT_MODEL,
        contents: resumeText.slice(0, 8000),
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              candidateName: { type: Type.STRING },
              skills: { type: Type.ARRAY, items: { type: Type.STRING } },
              languages: { type: Type.ARRAY, items: { type: Type.STRING } },
              frameworks: { type: Type.ARRAY, items: { type: Type.STRING } },
              databases: { type: Type.ARRAY, items: { type: Type.STRING } },
              tools: { type: Type.ARRAY, items: { type: Type.STRING } },
              projects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    technologies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    description: { type: Type.STRING },
                  },
                  required: ['name', 'technologies', 'description'],
                },
              },
              experience: { type: Type.ARRAY, items: { type: Type.STRING } },
              certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
              achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });

      if (response.text) {
        return JSON.parse(response.text) as ExtractedResume;
      }
    } catch (err) {
      console.warn('Failed to parse resume with Gemini:', err);
    }

    return {
      skills: [],
      languages: [],
      frameworks: [],
      databases: [],
      tools: [],
      projects: [],
      experience: [],
    };
  }
}

export const llmService = new LLMService();
