from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.models.models import DifficultyLevel, QuestionType

# Request Schemas
class DocumentUploadRequest(BaseModel):
    title: str = Field(..., description="Title of the document")
    content: str = Field(..., description="Content of the document")

class QuizGenerationRequest(BaseModel):
    document_id: str
    num_questions: int = 5
    difficulty: DifficultyLevel = DifficultyLevel.MEDIUM

class AnswerSubmission(BaseModel):
    question_id: str
    user_answer: str

class QuizSubmissionRequest(BaseModel):
    quiz_id: str
    answers: List[AnswerSubmission]

# Response Schemas
class QuestionResponse(BaseModel):
    id: str
    question_text: str
    question_type: QuestionType
    options: Optional[List[str]] = None
    difficulty: DifficultyLevel
    topic: str

class QuizResponse(BaseModel):
    id: str
    document_id: str
    questions: List[QuestionResponse]
    started_at: datetime

class AnswerFeedback(BaseModel):
    question_id: str
    is_correct: bool
    explanation: str
    correct_answer: str
    confidence_score: float

class QuizResultResponse(BaseModel):
    quiz_id: str
    score: float
    total_questions: int
    correct_answers: int
    answers_feedback: List[AnswerFeedback]
    completed_at: datetime
    time_spent: int

class DocumentResponse(BaseModel):
    id: str
    title: str
    uploaded_at: datetime
    processed: bool

class LearningAnalyticsResponse(BaseModel):
    user_id: str
    overall_proficiency: float
    topic_breakdown: dict
    recent_activity: List[dict]
    recommended_topics: List[str]