import pytest
from unittest.mock import Mock, patch
from app.core.llm_client import LLMClient
from app.models.models import QuestionType, DifficultyLevel

@pytest.fixture
def mock_anthropic_client():
    with patch('app.core.llm_client.anthropic.Anthropic') as mock:
        mock_instance = Mock()
        mock_instance.messages.create.return_value.content = [Mock(text='[{"question_text": "Test question", "question_type": "multiple_choice", "options": ["A", "B", "C", "D"], "correct_answer": "A", "explanation": "Test explanation", "topic": "Test topic", "difficulty": "medium"}]')]
        mock.return_value = mock_instance
        yield mock_instance

def test_llm_client_initialization():
    """Test LLMClient initialization"""
    with patch('app.core.llm_client.settings.ANTHROPIC_API_KEY', 'test_key'):
        client = LLMClient()
        assert client.client is not None
        assert client.model == "claude-3-haiku-20240307"

def test_generate_questions(mock_anthropic_client):
    """Test question generation"""
    with patch('app.core.llm_client.settings.ANTHROPIC_API_KEY', 'test_key'):
        client = LLMClient()
        
        document_content = "This is a test financial document about stocks and bonds."
        questions = client.generate_questions(document_content, num_questions=2)
        
        assert len(questions) > 0
        assert questions[0].question_text == "Test question"
        assert questions[0].question_type == QuestionType.MULTIPLE_CHOICE

def test_evaluate_answer(mock_anthropic_client):
    """Test answer evaluation"""
    with patch('app.core.llm_client.settings.ANTHROPIC_API_KEY', 'test_key'):
        client = LLMClient()
        
        mock_anthropic_client.messages.create.return_value.content = [
            Mock(text='{"is_correct": true, "explanation": "Good answer", "confidence_score": 0.9}')
        ]
        
        question = Mock()
        question.question_text = "What is diversification?"
        question.correct_answer = "Spreading investments across different assets"
        
        result = client.evaluate_answer(question, "Spreading investments across different assets")
        
        assert 'is_correct' in result
        assert 'explanation' in result
        assert 'confidence_score' in result

def test_generate_explanation(mock_anthropic_client):
    """Test explanation generation for incorrect answers"""
    with patch('app.core.llm_client.settings.ANTHROPIC_API_KEY', 'test_key'):
        client = LLMClient()
        
        mock_anthropic_client.messages.create.return_value.content = [
            Mock(text='Detailed explanation of why the answer is wrong and what the correct concepts are.')
        ]
        
        question = Mock()
        question.question_text = "Test question"
        question.question_type = QuestionType.MULTIPLE_CHOICE
        question.options = ["A", "B", "C", "D"]
        question.correct_answer = "A"
        
        explanation = client.generate_explanation(question, "Wrong answer")
        
        assert isinstance(explanation, str)
        assert len(explanation) > 0