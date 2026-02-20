from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class DifficultyLevel(str, Enum):
    EASY = "easy"
    MEDIUM = "medium"
    HARD = "hard"

class QuestionType(str, Enum):
    MULTIPLE_CHOICE = "multiple_choice"
    TRUE_FALSE = "true_false"
    SHORT_ANSWER = "short_answer"

class Question(BaseModel):
    id: str
    question_text: str
    question_type: QuestionType
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: str
    difficulty: DifficultyLevel
    topic: str
    source_document_id: str

class Answer(BaseModel):
    question_id: str
    user_answer: str
    is_correct: bool
    explanation: str
    confidence_score: float

class QuizAttempt(BaseModel):
    id: str
    user_id: str
    document_id: str
    questions: List[Question]
    answers: List[Answer]
    score: float
    started_at: datetime
    completed_at: Optional[datetime] = None
    time_spent: Optional[int] = None

class Document(BaseModel):
    id: str
    title: str
    content: str
    file_path: str
    uploaded_at: datetime
    processed: bool = False
    metadata: Dict[str, Any] = {}

class LearningProgress(BaseModel):
    user_id: str
    topic: str
    proficiency_level: float  # 0.0 to 1.0
    last_assessed: datetime
    total_questions: int
    correct_answers: int
    weak_areas: List[str]