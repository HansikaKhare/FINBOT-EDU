import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.api.documents import documents_storage
from app.api.quiz import quiz_storage

client = TestClient(app)

@pytest.fixture(autouse=True)
def clear_storages():
    """Clear storage between tests"""
    documents_storage.clear()
    quiz_storage.clear()

def test_document_upload():
    """Test document upload functionality"""
    # Test text document upload
    response = client.post(
        "/api/v1/documents/upload-text",
        json={
            "title": "Test Financial Report",
            "content": "This is a test financial document about stock market analysis and investment strategies."
        }
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "id" in data
    assert data["title"] == "Test Financial Report"
    assert data["processed"] == True

def test_quiz_generation():
    """Test quiz generation from document"""
    # First upload a document
    doc_response = client.post(
        "/api/v1/documents/upload-text",
        json={
            "title": "Test Document",
            "content": "Stock market analysis shows that diversification reduces risk. Bonds provide steady income while stocks offer growth potential."
        }
    )
    doc_id = doc_response.json()["id"]
    
    # Generate quiz
    quiz_response = client.post(
        "/api/v1/quiz/generate",
        json={
            "document_id": doc_id,
            "num_questions": 3,
            "difficulty": "medium"
        }
    )
    
    assert quiz_response.status_code == 200
    quiz_data = quiz_response.json()
    assert "id" in quiz_data
    assert quiz_data["document_id"] == doc_id
    assert len(quiz_data["questions"]) > 0

def test_quiz_submission():
    """Test quiz submission and scoring"""
    # Upload document and generate quiz
    doc_response = client.post(
        "/api/v1/documents/upload-text",
        json={
            "title": "Test Document",
            "content": "Diversification is a risk management strategy that mixes a wide variety of investments within a portfolio."
        }
    )
    doc_id = doc_response.json()["id"]
    
    quiz_response = client.post(
        "/api/v1/quiz/generate",
        json={
            "document_id": doc_id,
            "num_questions": 2
        }
    )
    quiz_id = quiz_response.json()["id"]
    questions = quiz_response.json()["questions"]
    
    # Submit answers
    answers = []
    for question in questions:
        answers.append({
            "question_id": question["id"],
            "user_answer": "Diversification spreads investments to reduce risk"  # Good answer
        })
    
    submit_response = client.post(
        f"/api/v1/quiz/submit/{quiz_id}",
        json={
            "quiz_id": quiz_id,
            "answers": answers
        }
    )
    
    assert submit_response.status_code == 200
    result = submit_response.json()
    assert "score" in result
    assert "correct_answers" in result
    assert "answers_feedback" in result

def test_analytics_endpoints():
    """Test analytics endpoints"""
    # Test overview endpoint
    overview_response = client.get("/api/v1/analytics/overview")
    assert overview_response.status_code == 200
    overview_data = overview_response.json()
    assert "total_documents" in overview_data
    assert "total_quizzes" in overview_data
    
    # Test performance endpoint (even with no data)
    performance_response = client.get("/api/v1/analytics/performance/test_user")
    assert performance_response.status_code == 200

def test_document_list_and_delete():
    """Test document listing and deletion"""
    # Upload a document
    client.post(
        "/api/v1/documents/upload-text",
        json={
            "title": "Document 1",
            "content": "Test content"
        }
    )
    
    # List documents
    list_response = client.get("/api/v1/documents/")
    assert list_response.status_code == 200
    documents = list_response.json()
    assert len(documents) > 0
    
    # Delete document
    doc_id = documents[0]["id"]
    delete_response = client.delete(f"/api/v1/documents/{doc_id}")
    assert delete_response.status_code == 200
    
    # Verify deletion
    get_response = client.get(f"/api/v1/documents/{doc_id}")
    assert get_response.status_code == 404