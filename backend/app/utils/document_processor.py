import PyPDF2
import io
from typing import Dict, Any
import re
from app.core.config import settings

class DocumentProcessor:
    def __init__(self):
        pass
    
    def extract_text_from_pdf(self, file_content: bytes) -> str:
        """Extract text from PDF file content"""
        try:
            pdf_reader = PyPDF2.PdfReader(io.BytesIO(file_content))
            text = ""
            
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
            
            return self._clean_text(text)
        except Exception as e:
            raise ValueError(f"Error processing PDF: {str(e)}")
    
    def extract_text_from_string(self, content: str) -> str:
        """Process text content directly"""
        return self._clean_text(content)
    
    def extract_metadata(self, content: str) -> Dict[str, Any]:
        """Extract metadata from document content"""
        return {
            "word_count": len(content.split()),
            "character_count": len(content),
            "paragraph_count": len(content.split('\n\n')),
            "financial_terms": ", ".join(self._extract_financial_terms(content)),
            "document_type": self._classify_document_type(content)
        }
    
    def _clean_text(self, text: str) -> str:
        """Clean and normalize text"""
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Remove special characters but keep financial symbols
        text = re.sub(r'[^\w\s$€£¥%.,;:!?()\-]', ' ', text)
        
        # Remove extra spaces around punctuation
        text = re.sub(r'\s+([.,;:!?])', r'\1', text)
        
        # Normalize line breaks
        text = re.sub(r'\n+', '\n', text)
        
        return text.strip()
    
    def _extract_financial_terms(self, text: str) -> list:
        """Extract common financial terms from text"""
        financial_terms = [
            'stock', 'bond', 'portfolio', 'dividend', 'yield', 'return', 'risk',
            'investment', 'market', 'trading', 'equity', 'debt', 'asset', 'liability',
            'revenue', 'profit', 'loss', 'cash flow', 'balance sheet', 'income statement',
            'diversification', 'volatility', 'beta', 'alpha', 'sharpe ratio',
            'interest rate', 'inflation', 'deflation', 'recession', 'growth',
            'valuation', 'fundamental analysis', 'technical analysis'
        ]
        
        found_terms = []
        text_lower = text.lower()
        
        for term in financial_terms:
            if term in text_lower:
                found_terms.append(term)
        
        return list(set(found_terms))  # Remove duplicates
    
    def _classify_document_type(self, text: str) -> str:
        """Classify document type based on content"""
        text_lower = text.lower()
        
        # Keywords for different document types
        classifications = {
            'annual_report': ['annual report', 'financial statements', 'audited', 'balance sheet'],
            'research_report': ['research', 'analysis', 'recommendation', 'target price'],
            'market_outlook': ['market', 'outlook', 'forecast', 'prediction'],
            'investment_guide': ['guide', 'how to', 'strategy', 'approach'],
            'news_article': ['reported', 'according to', 'source', 'press release']
        }
        
        scores = {}
        for doc_type, keywords in classifications.items():
            score = sum(1 for keyword in keywords if keyword in text_lower)
            scores[doc_type] = score
        
        # Return the type with highest score, or 'general' if no clear winner
        if scores:
            best_type = max(scores, key=scores.get)
            if scores[best_type] > 0:
                return best_type
        
        return 'general'
    
    def summarize_document(self, content: str, max_length: int = 500) -> str:
        """Create a summary of the document"""
        # Simple summarization by taking first part of document
        sentences = content.split('.')
        summary_sentences = []
        current_length = 0
        
        for sentence in sentences:
            if current_length + len(sentence) <= max_length:
                summary_sentences.append(sentence)
                current_length += len(sentence) + 1  # +1 for period
            else:
                break
        
        return '.'.join(summary_sentences) + '.'

# Global instance
document_processor = DocumentProcessor()