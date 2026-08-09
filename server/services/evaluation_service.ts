/**
 * AI Interview Coach - Evaluation Service
 * Computes overall performance summary, analytics, and topic recommendations.
 */
import { InterviewSession, InterviewSummaryData } from '../../src/types';

export class EvaluationService {
  /**
   * Generates a comprehensive analytics summary for a completed interview session.
   */
  public generateSummary(session: InterviewSession): InterviewSummaryData {
    const answeredQuestions = session.questions.filter((q) => q.evaluation);

    if (answeredQuestions.length === 0) {
      return {
        overallScore: 50,
        clarityScorePercentage: 50,
        technicalScorePercentage: 50,
        relevanceScorePercentage: 50,
        strongestAreas: ['Interview completed'],
        areasToImprove: ['Practice speaking with more technical detail'],
        struggledQuestions: [],
        recommendedTopics: ['Core Language Fundamentals'],
        totalDurationMinutes: 5,
      };
    }

    let totalClaritySum = 0;
    let totalTechSum = 0;
    let totalRelevanceSum = 0;
    let totalOverallSum = 0;

    const allStrengths: string[] = [];
    const allWeaknesses: string[] = [];
    const struggledQuestions: InterviewSummaryData['struggledQuestions'] = [];

    answeredQuestions.forEach((q) => {
      if (q.evaluation) {
        totalClaritySum += q.evaluation.clarity; // 1-3
        totalTechSum += q.evaluation.technical_depth; // 1-3
        totalRelevanceSum += q.evaluation.relevance; // 1-3
        totalOverallSum += q.evaluation.overall; // 1-10

        allStrengths.push(...q.evaluation.strengths);
        allWeaknesses.push(...q.evaluation.weaknesses);

        if (q.evaluation.overall <= 6) {
          struggledQuestions.push({
            question: q.questionText,
            answer: q.answerTranscript || 'No response recorded',
            feedback: q.evaluation.feedback,
            score: q.evaluation.overall,
          });
        }
      }
    });

    const count = answeredQuestions.length;
    const avgClarity = totalClaritySum / count; // 1 to 3
    const avgTech = totalTechSum / count; // 1 to 3
    const avgRelevance = totalRelevanceSum / count; // 1 to 3
    const avgOverall = totalOverallSum / count; // 1 to 10

    // Convert to percentages (1=33%, 2=67%, 3=100%)
    const clarityScorePercentage = Math.round((avgClarity / 3) * 100);
    const technicalScorePercentage = Math.round((avgTech / 3) * 100);
    const relevanceScorePercentage = Math.round((avgRelevance / 3) * 100);

    // Overall score scaled to 0-100
    const overallScore = Math.round((avgOverall / 10) * 100);

    // Deduplicate strengths & weaknesses
    const uniqueStrengths = Array.from(new Set(allStrengths)).slice(0, 5);
    const uniqueWeaknesses = Array.from(new Set(allWeaknesses)).slice(0, 5);

    // Recommend topics based on role and weaknesses
    const recommendedTopics = this.deriveRecommendedTopics(
      session.config.role,
      uniqueWeaknesses,
      technicalScorePercentage
    );

    // Calculate duration
    const start = new Date(session.startTime).getTime();
    const end = session.endTime ? new Date(session.endTime).getTime() : Date.now();
    const durationMinutes = Math.max(1, Math.round((end - start) / (1000 * 60)));

    return {
      overallScore,
      clarityScorePercentage,
      technicalScorePercentage,
      relevanceScorePercentage,
      strongestAreas: uniqueStrengths.length > 0 ? uniqueStrengths : ['Clear verbal communication'],
      areasToImprove: uniqueWeaknesses.length > 0 ? uniqueWeaknesses : ['Deepen implementation trade-off details'],
      struggledQuestions,
      recommendedTopics,
      totalDurationMinutes: durationMinutes,
    };
  }

  private deriveRecommendedTopics(role: string, weaknesses: string[], techScorePct: number): string[] {
    const topicsMap: Record<string, string[]> = {
      'Java Backend Developer': [
        'JVM Internal Architecture & GC Tuning',
        'Spring Boot & Dependency Injection Lifecycle',
        'Multithreading, Locks, and Concurrency Package',
        'SQL Indexing and JPA Query Optimization',
      ],
      'Python Developer': [
        'Python Memory Management & Asyncio Event Loop',
        'Object-Oriented Design Patterns & Magic Methods',
        'FastAPI/Django Performance Optimization',
        'Data Structures & Time Complexity in Python',
      ],
      'Full Stack Developer': [
        'React State Reconciliation & Custom Hooks',
        'REST vs GraphQL vs WebSockets Architecture',
        'Database Schema Design & Query Indexing',
        'Security Best Practices (XSS, CSRF, CORS, Auth)',
      ],
    };

    const defaultTopics = [
      'System Architecture Trade-offs',
      'Data Structures & Algorithms',
      'Database Query Optimization',
      'API Security & Reliability',
    ];

    const specific = topicsMap[role] || defaultTopics;

    if (techScorePct < 70) {
      return specific;
    }
    return specific.slice(0, 3);
  }
}

export const evaluationService = new EvaluationService();
