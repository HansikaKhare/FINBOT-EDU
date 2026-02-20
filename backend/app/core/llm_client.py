import google.generativeai as genai  # Using this despite deprecation notice as google.genai is not yet stable for all use cases
from typing import List, Dict, Any, Optional
import json
from app.core.config import settings
from app.models.models import Question, QuestionType, DifficultyLevel

class LLMClient:
    def __init__(self):
        if not settings.GOOGLE_API_KEY:
            raise ValueError("GOOGLE_API_KEY not found in environment variables")
        
        genai.configure(api_key=settings.GOOGLE_API_KEY)
        self.model = genai.GenerativeModel(settings.LLM_MODEL)
    
    def generate_questions(self, document_content: str, num_questions: int = 5, 
                          difficulty: DifficultyLevel = DifficultyLevel.MEDIUM) -> List[Question]:
        """Generate questions based on document content"""
        
        # Fallback to sample questions if API quota is exceeded
        try:
            difficulty_prompts = {
                DifficultyLevel.EASY: "Create straightforward questions that test basic understanding.",
                DifficultyLevel.MEDIUM: "Create questions that require analysis and application of concepts.",
                DifficultyLevel.HARD: "Create challenging questions that require deep understanding and critical thinking."
            }
            
            prompt = f"""
            Based on the following financial document, create {num_questions} assessment questions.

            Document Content:
            {document_content}

            Difficulty Level: {difficulty.value}
            Instruction: {difficulty_prompts[difficulty]}

            Please provide questions in the following JSON format:
            [
                {{
                    "question_text": "The question content",
                    "question_type": "multiple_choice",
                    "options": ["Option A", "Option B", "Option C", "Option D"],
                    "correct_answer": "Correct option",
                    "explanation": "Detailed explanation of why this is correct and why others are wrong",
                    "topic": "Main topic this question addresses",
                    "difficulty": "{difficulty.value}"
                }}
            ]

            Guidelines:
            - Vary question types (multiple choice, true/false, short answer)
            - Ensure questions are relevant to the document content
            - Provide clear, unambiguous correct answers
            - Include comprehensive explanations that help learning
            - Focus on key financial concepts and their practical applications
            """
            
            response = self.model.generate_content(prompt)
        except Exception as e:
            if "429" in str(e) or "quota" in str(e).lower():
                print("API quota exceeded, using fallback questions")
                return self._generate_fallback_questions(num_questions, difficulty)
            else:
                raise e
        
        # Extract and parse the JSON response
        response_text = response.text
        try:
            questions_data = json.loads(response_text)
            return self._parse_questions(questions_data, document_content)
        except json.JSONDecodeError:
            # If JSON parsing fails, try to extract JSON from markdown code blocks
            import re
            json_match = re.search(r'\[[\s\S]*\]', response_text)
            if json_match:
                questions_data = json.loads(json_match.group())
                return self._parse_questions(questions_data, document_content)
            else:
                raise ValueError("Failed to parse questions from LLM response")
    
    def evaluate_answer(self, question: Question, user_answer: str) -> Dict[str, Any]:
        """Evaluate user's answer and provide detailed feedback"""
        
        prompt = f"""
        Question: {question.question_text}
        Correct Answer: {question.correct_answer}
        User's Answer: {user_answer}
        
        Please evaluate this answer and provide feedback in the following JSON format:
        {{
            "is_correct": true/false,
            "explanation": "Detailed explanation of the evaluation",
            "correct_concepts": ["list", "of", "correct", "concepts", "mentioned"],
            "missing_concepts": ["list", "of", "concepts", "user", "missed"],
            "confidence_score": 0.0-1.0
        }}
        
        Guidelines:
        - Be specific about what was correct or incorrect
        - Highlight key financial concepts
        - Suggest learning resources if needed
        - Provide constructive feedback for incorrect answers
        """
        
        response = self.model.generate_content(prompt)
        
        response_text = response.text
        try:
            return json.loads(response_text)
        except json.JSONDecodeError:
            # Extract JSON from response
            import re
            json_match = re.search(r'\{[\s\S]*\}', response_text)
            if json_match:
                return json.loads(json_match.group())
            else:
                # Fallback response
                return {
                    "is_correct": False,
                    "explanation": "Unable to process answer evaluation.",
                    "correct_concepts": [],
                    "missing_concepts": [],
                    "confidence_score": 0.0
                }
    
    def generate_explanation(self, incorrect_question: Question, user_answer: str) -> str:
        """Generate detailed explanation for incorrect answers"""
        
        prompt = f"""
        Question: {incorrect_question.question_text}
        Question Type: {incorrect_question.question_type.value}
        Options: {incorrect_question.options or 'None'}
        Correct Answer: {incorrect_question.correct_answer}
        User's Incorrect Answer: {user_answer}
        
        Provide a comprehensive explanation that:
        1. Clearly explains why the user's answer is incorrect
        2. Explains the correct answer in detail
        3. Connects to broader financial concepts
        4. Provides practical examples or analogies
        5. Suggests how to avoid similar mistakes
        
        Focus on educational value rather than just correction.
        """
        
        response = self.model.generate_content(prompt)
        
        return response.text
    
    def identify_knowledge_gaps(self, questions: List[Question], answers: List[Dict]) -> List[str]:
        """Identify knowledge gaps based on user performance"""
        
        incorrect_answers = [
            (q, a) for q, a in zip(questions, answers) 
            if not a.get('is_correct', False)
        ]
        
        if not incorrect_answers:
            return []
        
        questions_text = "\n".join([
            f"Q{i+1}: {q.question_text}\nUser Answer: {a.get('user_answer', 'N/A')}\nCorrect Answer: {q.correct_answer}"
            for i, (q, a) in enumerate(incorrect_answers)
        ])
        
        prompt = f"""
        Based on the following incorrectly answered questions, identify the main knowledge gaps:
        
        {questions_text}
        
        Please provide a list of knowledge gaps in this JSON format:
        {{
            "knowledge_gaps": ["gap1", "gap2", "gap3"],
            "recommended_topics": ["topic1", "topic2"],
            "study_recommendations": ["recommendation1", "recommendation2"]
        }}
        
        Focus on specific financial concepts and skills that need improvement.
        """
        
        response = self.model.generate_content(prompt)
        
        response_text = response.text
        try:
            result = json.loads(response_text)
            return result.get('knowledge_gaps', [])
        except json.JSONDecodeError:
            return []
    
    def _generate_fallback_questions(self, num_questions: int, difficulty: DifficultyLevel) -> List[Question]:
        """Generate fallback questions when API quota is exceeded"""
        fallback_questions = [
            {
                "question_text": "What is the primary purpose of a balance sheet?",
                "question_type": "multiple_choice",
                "options": [
                    "To show cash flow over time",
                    "To display a company's financial position at a specific point in time",
                    "To track daily expenses",
                    "To calculate employee salaries"
                ],
                "correct_answer": "To display a company's financial position at a specific point in time",
                "explanation": "A balance sheet provides a snapshot of a company's assets, liabilities, and equity at a specific point in time, showing what the company owns and owes.",
                "topic": "Financial Statements",
                "difficulty": "easy"
            },
            {
                "question_text": "Which ratio measures a company's ability to meet short-term obligations?",
                "question_type": "multiple_choice",
                "options": [
                    "Debt-to-equity ratio",
                    "Current ratio",
                    "Return on equity",
                    "Price-to-earnings ratio"
                ],
                "correct_answer": "Current ratio",
                "explanation": "The current ratio compares current assets to current liabilities, indicating whether a company can pay its short-term obligations using its current assets.",
                "topic": "Financial Ratios",
                "difficulty": "medium"
            },
            {
                "question_text": "What does NPV (Net Present Value) represent in investment analysis?",
                "question_type": "multiple_choice",
                "options": [
                    "The total revenue generated",
                    "The difference between present value of cash inflows and outflows",
                    "The company's market capitalization",
                    "The annual profit margin"
                ],
                "correct_answer": "The difference between present value of cash inflows and outflows",
                "explanation": "NPV calculates the difference between the present value of cash inflows and the present value of cash outflows over a period of time, helping determine investment profitability.",
                "topic": "Investment Analysis",
                "difficulty": "medium"
            },
            {
                "question_text": "Which of the following is NOT a component of working capital?",
                "question_type": "multiple_choice",
                "options": [
                    "Accounts receivable",
                    "Inventory",
                    "Long-term debt",
                    "Cash"
                ],
                "correct_answer": "Long-term debt",
                "explanation": "Working capital consists of current assets minus current liabilities. Long-term debt is a liability but not part of working capital calculations.",
                "topic": "Working Capital",
                "difficulty": "easy"
            },
            {
                "question_text": "What is the primary risk associated with high financial leverage?",
                "question_type": "multiple_choice",
                "options": [
                    "Increased market share",
                    "Higher potential for losses during economic downturns",
                    "Reduced operational efficiency",
                    "Decreased asset turnover"
                ],
                "correct_answer": "Higher potential for losses during economic downturns",
                "explanation": "High financial leverage amplifies both gains and losses. During economic downturns, highly leveraged companies face greater risk of insolvency due to fixed debt obligations.",
                "topic": "Financial Risk",
                "difficulty": "hard"
            }
        ]
        
        # Filter by difficulty and limit to requested number
        filtered_questions = [q for q in fallback_questions if DifficultyLevel(q['difficulty']) == difficulty]
        if not filtered_questions:
            filtered_questions = fallback_questions[:num_questions]
        
        selected_questions = filtered_questions[:num_questions]
        
        questions = []
        for i, q_data in enumerate(selected_questions):
            question = Question(
                id=f"fallback_q_{i}_{hash(str(selected_questions)) % 10000}",
                question_text=q_data['question_text'],
                question_type=QuestionType(q_data['question_type']),
                options=q_data.get('options'),
                correct_answer=q_data['correct_answer'],
                explanation=q_data.get('explanation', 'No explanation provided'),
                difficulty=DifficultyLevel(q_data['difficulty']),
                topic=q_data['topic'],
                source_document_id="fallback_questions"
            )
            questions.append(question)
        
        return questions

    def _parse_questions(self, questions_data: List[Dict], document_content: str) -> List[Question]:
        """Parse raw question data into Question objects"""
        questions = []
        
        for i, q_data in enumerate(questions_data):
            try:
                print(f"Processing question {i}: {q_data}")
                
                # Ensure options field exists and is valid
                options = q_data.get('options')
                if not options or not isinstance(options, list):
                    print(f"Warning: No valid options for question {i}, using fallback options")
                    options = ['Option A', 'Option B', 'Option C', 'Option D']
                
                question = Question(
                    id=f"q_{i}_{hash(document_content) % 10000}",
                    question_text=q_data['question_text'],
                    question_type=QuestionType(q_data['question_type']),
                    options=options,
                    correct_answer=q_data['correct_answer'],
                    explanation=q_data.get('explanation', 'No explanation provided'),
                    difficulty=DifficultyLevel(q_data['difficulty']),
                    topic=q_data['topic'],
                    source_document_id=f"doc_{hash(document_content) % 10000}"
                )
                questions.append(question)
                print(f"Successfully created question {i}")
            except KeyError as e:
                print(f"Missing required field in question data: {e}")
                print(f"Question data: {q_data}")
                # Create a fallback question with minimal data
                fallback_options = q_data.get('options', ['Option A', 'Option B', 'Option C', 'Option D'])
                if not isinstance(fallback_options, list) or len(fallback_options) == 0:
                    fallback_options = ['Option A', 'Option B', 'Option C', 'Option D']
                
                fallback_question = Question(
                    id=f"fallback_q_{i}_{hash(str(questions_data)) % 10000}",
                    question_text=q_data.get('question_text', 'Unknown question'),
                    question_type=QuestionType.MULTIPLE_CHOICE,
                    options=fallback_options,
                    correct_answer=q_data.get('correct_answer', 'Option A'),
                    explanation='Fallback explanation due to incomplete data',
                    difficulty=DifficultyLevel.MEDIUM,
                    topic='General Finance',
                    source_document_id="incomplete_data"
                )
                questions.append(fallback_question)
                print(f"Created fallback question {i}")
        
        return questions

# Global instance
llm_client = LLMClient()