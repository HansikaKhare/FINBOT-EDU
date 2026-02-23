from fastapi import APIRouter, HTTPException, Depends
from typing import List
import uuid
from datetime import datetime

from app.schemas.schemas import (
    QuizGenerationRequest, QuizResponse, QuestionResponse,
    QuizSubmissionRequest, QuizResultResponse, AnswerFeedback
)
from app.models.models import Question, Answer, QuizAttempt
from app.core.llm_client import llm_client
from app.core.vector_db import vector_db
from app.api.documents import documents_storage

router = APIRouter()

# In-memory storage for demo (would use database in production)
quiz_storage = {}

@router.post("/generate", response_model=QuizResponse)
async def generate_quiz(request: QuizGenerationRequest):
    """Generate a quiz based on a document"""
    # Check if document exists
    print(f"Looking for document ID: {request.document_id}")
    print(f"Available documents: {list(documents_storage.keys())}")
    if request.document_id not in documents_storage:
        raise HTTPException(status_code=404, detail="Document not found")
    
    document = documents_storage[request.document_id]
    
    try:
        # Get relevant chunks from vector database
        relevant_chunks = vector_db.search_similar(
            "key financial concepts", 
            n_results=3, 
            document_id=request.document_id
        )
        
        # Combine relevant content
        content_for_quiz = "\n".join([chunk['document'] for chunk in relevant_chunks])
        if not content_for_quiz:
            content_for_quiz = document.content[:2000]  # Fallback to first 2000 chars
        
        # Generate questions using LLM
        questions = llm_client.generate_questions(
            content_for_quiz,
            num_questions=request.num_questions,
            difficulty=request.difficulty
        )
        
        # Convert to response format
        question_responses = [
            QuestionResponse(
                id=q.id,
                question_text=q.question_text,
                question_type=q.question_type,
                options=q.options,
                difficulty=q.difficulty,
                topic=q.topic
            )
            for q in questions
        ]
        
        # Create quiz attempt
        quiz_id = str(uuid.uuid4())
        quiz_attempt = QuizAttempt(
            id=quiz_id,
            user_id="default_user",  # Would be from auth in production
            document_id=request.document_id,
            questions=questions,
            answers=[],
            score=0.0,
            started_at=datetime.now()
        )
        
        # Store quiz (demo purposes)
        quiz_storage[quiz_id] = quiz_attempt
        
        return QuizResponse(
            id=quiz_id,
            document_id=request.document_id,
            questions=question_responses,
            started_at=quiz_attempt.started_at
        )
        
    except Exception as e:
        import traceback
        print(f"Error generating quiz: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error generating quiz: {str(e)}")

@router.post("/submit/{quiz_id}", response_model=QuizResultResponse)
async def submit_quiz(quiz_id: str, request: QuizSubmissionRequest):
    """Submit quiz answers and get results"""
    print(f"=== Quiz Submission Debug ===")
    print(f"Quiz ID: {quiz_id}")
    print(f"Available quizzes: {list(quiz_storage.keys())}")
    print(f"Request data: {request}")
    print(f"Request answers: {request.answers}")
    
    if quiz_id not in quiz_storage:
        print(f"ERROR: Quiz {quiz_id} not found in storage")
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    quiz_attempt = quiz_storage[quiz_id]
    print(f"Found quiz attempt: {quiz_attempt.id}")
    print(f"Quiz questions: {len(quiz_attempt.questions)}")
    
    try:
        answers_feedback = []
        correct_count = 0
        
        # Process each answer
        print(f"Processing {len(request.answers)} answers")
        for answer_submission in request.answers:
            print(f"Processing answer for question {answer_submission.question_id}: {answer_submission.user_answer}")
            
            # Find the corresponding question
            question = next(
                (q for q in quiz_attempt.questions if q.id == answer_submission.question_id),
                None
            )
            
            if not question:
                print(f"WARNING: Question {answer_submission.question_id} not found")
                continue
            
            print(f"Found question: {question.question_text}")
            print(f"Correct answer should be: {question.correct_answer}")
            
            # Evaluate answer using LLM
            try:
                print(f"Evaluating answer: {answer_submission.user_answer}")
                evaluation = llm_client.evaluate_answer(
                    question,
                    answer_submission.user_answer
                )
                print(f"Evaluation result: {evaluation}")
            except Exception as e:
                print(f"Error during evaluation: {e}")
                # Fallback evaluation
                is_correct = str(answer_submission.user_answer).strip().lower() == str(question.correct_answer).strip().lower()
                evaluation = {
                    "is_correct": is_correct,
                    "explanation": "Answer evaluated using simple string comparison due to API issues",
                    "correct_concepts": [],
                    "missing_concepts": [],
                    "confidence_score": 1.0 if is_correct else 0.0
                }
                print(f"Using fallback evaluation: {evaluation}")
            
            # Create answer object
            answer = Answer(
                question_id=answer_submission.question_id,
                user_answer=answer_submission.user_answer,
                is_correct=evaluation.get('is_correct', False),
                explanation=evaluation.get('explanation', ''),
                confidence_score=evaluation.get('confidence_score', 0.0)
            )
            
            quiz_attempt.answers.append(answer)
            
            # Create feedback response
            feedback = AnswerFeedback(
                question_id=answer_submission.question_id,
                is_correct=answer.is_correct,
                explanation=answer.explanation,
                correct_answer=question.correct_answer,
                confidence_score=answer.confidence_score
            )
            
            answers_feedback.append(feedback)
            
            if answer.is_correct:
                correct_count += 1
            print(f"Answer processed. Correct: {answer.is_correct}")
        
        # Calculate final score
        total_questions = len(quiz_attempt.questions)
        quiz_attempt.score = (correct_count / total_questions) * 100 if total_questions > 0 else 0
        quiz_attempt.completed_at = datetime.now()
        
        # Calculate time spent (simplified)
        time_spent = int((quiz_attempt.completed_at - quiz_attempt.started_at).total_seconds())
        quiz_attempt.time_spent = time_spent
        
        print(f"Quiz completed. Score: {quiz_attempt.score}%, Correct: {correct_count}/{total_questions}")
        
        return QuizResultResponse(
            quiz_id=quiz_id,
            score=quiz_attempt.score,
            total_questions=total_questions,
            correct_answers=correct_count,
            answers_feedback=answers_feedback,
            completed_at=quiz_attempt.completed_at,
            time_spent=time_spent
        )
        
    except Exception as e:
        print(f"ERROR in quiz submission: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Error processing quiz submission: {str(e)}")

@router.get("/{quiz_id}")
async def get_quiz(quiz_id: str):
    """Get quiz details"""
    if quiz_id not in quiz_storage:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    quiz = quiz_storage[quiz_id]
    
    # Return quiz without answers for security
    return {
        "id": quiz.id,
        "document_id": quiz.document_id,
        "questions": [
            {
                "id": q.id,
                "question_text": q.question_text,
                "question_type": q.question_type.value,
                "options": q.options,
                "difficulty": q.difficulty.value,
                "topic": q.topic
            }
            for q in quiz.questions
        ],
        "started_at": quiz.started_at,
        "completed_at": quiz.completed_at
    }

@router.get("/history/{user_id}")
async def get_quiz_history(user_id: str):
    """Get quiz history for a user"""
    user_quizzes = [
        {
            "id": quiz.id,
            "document_id": quiz.document_id,
            "score": quiz.score,
            "completed_at": quiz.completed_at,
            "time_spent": quiz.time_spent
        }
        for quiz in quiz_storage.values()
        if quiz.user_id == user_id and quiz.completed_at
    ]
    
    return {"quizzes": user_quizzes}