from fastapi import APIRouter
from typing import Dict, List
from datetime import datetime, timedelta

from app.api.documents import documents_storage
from app.api.quiz import quiz_storage

router = APIRouter()

@router.get("/overview")
async def get_analytics_overview():
    """Get overall analytics overview"""
    total_documents = len(documents_storage)
    total_quizzes = len(quiz_storage)
    
    # Calculate recent activity (last 30 days)
    thirty_days_ago = datetime.now() - timedelta(days=30)
    recent_quizzes = [
        quiz for quiz in quiz_storage.values()
        if quiz.started_at >= thirty_days_ago
    ]
    
    avg_score = 0.0
    if recent_quizzes:
        completed_recent = [q for q in recent_quizzes if q.completed_at]
        if completed_recent:
            avg_score = sum(q.score for q in completed_recent) / len(completed_recent)
    
    return {
        "total_documents": total_documents,
        "total_quizzes": total_quizzes,
        "recent_quizzes": len(recent_quizzes),
        "average_score": round(avg_score, 2),
        "active_users": 1  # Demo - would be calculated from real data
    }

@router.get("/performance/{user_id}")
async def get_user_performance(user_id: str):
    """Get detailed user performance metrics"""
    user_quizzes = [
        quiz for quiz in quiz_storage.values()
        if quiz.user_id == user_id and quiz.completed_at
    ]
    
    if not user_quizzes:
        return {
            "user_id": user_id,
            "total_attempts": 0,
            "average_score": 0,
            "best_score": 0,
            "recent_performance": [],
            "topic_breakdown": {}
        }
    
    # Calculate performance metrics
    scores = [quiz.score for quiz in user_quizzes]
    average_score = sum(scores) / len(scores)
    best_score = max(scores)
    
    # Recent performance (last 10 quizzes)
    recent_performance = [
        {
            "quiz_id": quiz.id,
            "score": quiz.score,
            "completed_at": quiz.completed_at.isoformat(),
            "time_spent": quiz.time_spent
        }
        for quiz in sorted(user_quizzes, key=lambda x: x.completed_at, reverse=True)[:10]
    ]
    
    # Topic breakdown
    topic_scores = {}
    for quiz in user_quizzes:
        for question in quiz.questions:
            topic = question.topic
            if topic not in topic_scores:
                topic_scores[topic] = {"scores": [], "count": 0}
            topic_scores[topic]["scores"].append(quiz.score)
            topic_scores[topic]["count"] += 1
    
    topic_breakdown = {
        topic: {
            "average_score": sum(data["scores"]) / len(data["scores"]),
            "attempt_count": data["count"]
        }
        for topic, data in topic_scores.items()
    }
    
    return {
        "user_id": user_id,
        "total_attempts": len(user_quizzes),
        "average_score": round(average_score, 2),
        "best_score": round(best_score, 2),
        "recent_performance": recent_performance,
        "topic_breakdown": topic_breakdown
    }

@router.get("/document-stats/{document_id}")
async def get_document_statistics(document_id: str):
    """Get statistics for a specific document"""
    if document_id not in documents_storage:
        return {"error": "Document not found"}
    
    # Find quizzes related to this document
    document_quizzes = [
        quiz for quiz in quiz_storage.values()
        if quiz.document_id == document_id and quiz.completed_at
    ]
    
    if not document_quizzes:
        return {
            "document_id": document_id,
            "total_attempts": 0,
            "average_score": 0,
            "completion_rate": 0
        }
    
    # Calculate document statistics
    total_attempts = len(document_quizzes)
    scores = [quiz.score for quiz in document_quizzes]
    average_score = sum(scores) / len(scores)
    
    # Completion rate (quizzes that were actually completed)
    completed_count = len([q for q in document_quizzes if q.completed_at])
    completion_rate = (completed_count / total_attempts) * 100
    
    return {
        "document_id": document_id,
        "total_attempts": total_attempts,
        "average_score": round(average_score, 2),
        "completion_rate": round(completion_rate, 2)
    }