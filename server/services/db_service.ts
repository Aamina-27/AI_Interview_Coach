/**
 * AI Interview Coach - DB Service
 * File-backed persistence for interviews and question records.
 */
import fs from 'fs';
import path from 'path';
import { CONFIG } from '../config';
import { InterviewSession } from '../../src/types';

interface DatabaseSchema {
  interviews: Record<string, InterviewSession>;
}

class DbService {
  private filePath: string;

  constructor() {
    this.filePath = path.resolve(process.cwd(), CONFIG.DB_FILE_PATH);
    this.ensureDbFileExists();
  }

  private ensureDbFileExists(): void {
    if (!fs.existsSync(this.filePath)) {
      const initialData: DatabaseSchema = { interviews: {} };
      fs.writeFileSync(this.filePath, JSON.stringify(initialData, null, 2), 'utf-8');
    }
  }

  private readDb(): DatabaseSchema {
    try {
      this.ensureDbFileExists();
      const content = fs.readFileSync(this.filePath, 'utf-8');
      return JSON.parse(content) as DatabaseSchema;
    } catch (error) {
      console.error('Error reading DB file, resetting:', error);
      return { interviews: {} };
    }
  }

  private writeDb(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('Error writing DB file:', error);
    }
  }

  public getInterview(id: string): InterviewSession | null {
    const db = this.readDb();
    return db.interviews[id] || null;
  }

  public saveInterview(session: InterviewSession): InterviewSession {
    const db = this.readDb();
    db.interviews[session.id] = session;
    this.writeDb(db);
    return session;
  }

  public getAllInterviews(): InterviewSession[] {
    const db = this.readDb();
    return Object.values(db.interviews).sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  }

  public deleteInterview(id: string): boolean {
    const db = this.readDb();
    if (db.interviews[id]) {
      delete db.interviews[id];
      this.writeDb(db);
      return true;
    }
    return false;
  }
}

export const dbService = new DbService();
