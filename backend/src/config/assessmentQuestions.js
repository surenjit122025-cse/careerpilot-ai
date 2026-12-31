/**
 * Comprehensive Curated Adaptive Question Bank
 *
 * 15 Canonical Subjects x 27 Questions (9 Easy, 9 Medium, 9 Hard) = 405 Questions
 * Supports 25-question adaptive assessments with zero duplicate or exhausted pools.
 *
 * Question types supported:
 *  - MCQ (single correct option)
 *  - MULTIPLE_CHOICE (multiple correct options)
 *  - OUTPUT_PREDICTION (code snippet + expected output)
 *  - CODING (debugging / fill-in-the-blank / logic)
 *  - SCENARIO (architecture / real-world application)
 */

import { PYTHON_SQL_QUESTIONS } from './questions/pythonSql.js';
import { JS_TS_JAVA_QUESTIONS } from './questions/jsTsJava.js';
import { REACT_NODE_SYSTEM_QUESTIONS } from './questions/reactNodeSystem.js';
import { DATA_DBMS_DSA_QUESTIONS } from './questions/dataDbmsDsa.js';
import { GIT_DOCKER_AWS_QUESTIONS } from './questions/gitDockerAws.js';

export const ASSESSMENT_QUESTIONS = [
  ...PYTHON_SQL_QUESTIONS,
  ...JS_TS_JAVA_QUESTIONS,
  ...REACT_NODE_SYSTEM_QUESTIONS,
  ...DATA_DBMS_DSA_QUESTIONS,
  ...GIT_DOCKER_AWS_QUESTIONS,
];

/**
 * Alias lookup table so skill names like "Data Structures & Algorithms", "JS", "TS", etc.
 * resolve cleanly to canonical question bank skills.
 */
export const SKILL_ALIASES = {
  python: 'Python',
  sql: 'SQL',
  javascript: 'JavaScript',
  js: 'JavaScript',
  typescript: 'TypeScript',
  ts: 'TypeScript',
  java: 'Java',
  react: 'React',
  reactjs: 'React',
  'node.js': 'Node.js',
  nodejs: 'Node.js',
  node: 'Node.js',
  'machine learning': 'Machine Learning',
  ml: 'Machine Learning',
  'scikit-learn': 'Machine Learning',
  statistics: 'Statistics',
  'statistical modeling': 'Statistics',
  dbms: 'DBMS',
  'database management systems': 'DBMS',
  postgresql: 'DBMS',
  dsa: 'DSA',
  'data structures & algorithms': 'DSA',
  'data structures and algorithms': 'DSA',
  git: 'Git',
  'git & version control': 'Git',
  docker: 'Docker',
  aws: 'AWS',
  'amazon web services': 'AWS',
  'system design & architecture': 'System Design & Architecture',
  'system design': 'System Design & Architecture',
};

export function resolveCanonicalSkill(nameOrAlias) {
  if (!nameOrAlias) return null;
  const clean = nameOrAlias.trim().toLowerCase();
  return SKILL_ALIASES[clean] || nameOrAlias.trim();
}
