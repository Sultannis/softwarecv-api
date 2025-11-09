export interface ParsedResumeContact {
  fullName?: string | null;
  email?: string | null;
  linkedin?: string | null;
  github?: string | null;
  country?: string | null;
  personalWebsite?: string | null;
}

export interface ParsedResumeExperience {
  role: string;
  companyName?: string | null;
  timeRange?: string | null;
  companyLocation?: string | null;
  stack?: string | null;
  achievements?: string[];
  orderIndex?: number;
}

export interface ParsedResumeEducation {
  degree?: string | null;
  major?: string | null;
  university?: string | null;
  timeRange?: string | null;
  orderIndex?: number;
}

export interface ParsedResumeData {
  contact?: ParsedResumeContact;
  aboutMe?: string | null;
  skills?: { name: string; category?: string; orderIndex?: number }[];
  experiences?: ParsedResumeExperience[];
  educations?: ParsedResumeEducation[];
  rawText?: string;
}

