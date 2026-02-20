import pytest
from app.utils.document_processor import DocumentProcessor

def test_document_processor_initialization():
    """Test DocumentProcessor initialization"""
    processor = DocumentProcessor()
    assert processor is not None

def test_clean_text():
    """Test text cleaning functionality"""
    processor = DocumentProcessor()
    
    # Test with messy text
    messy_text = "  This   is  a   test   text.   With   extra   spaces!   "
    cleaned = processor._clean_text(messy_text)
    
    # Should remove extra spaces but preserve single spaces
    assert "  " not in cleaned
    assert cleaned == "This is a test text. With extra spaces!"

def test_extract_financial_terms():
    """Test financial term extraction"""
    processor = DocumentProcessor()
    
    text = "This document discusses stock market investments, portfolio diversification, and risk management."
    terms = processor._extract_financial_terms(text)
    
    # Should find relevant financial terms
    assert 'stock' in terms
    assert 'portfolio' in terms
    assert 'risk' in terms
    assert len(terms) >= 3

def test_classify_document_type():
    """Test document type classification"""
    processor = DocumentProcessor()
    
    # Test annual report classification
    annual_report_text = "This is the annual report with financial statements and audited balance sheet data."
    doc_type = processor._classify_document_type(annual_report_text)
    assert doc_type in ['annual_report', 'general']
    
    # Test research report classification
    research_text = "Our research analysis shows a buy recommendation with target price of $150."
    doc_type = processor._classify_document_type(research_text)
    assert doc_type in ['research_report', 'general']

def test_summarize_document():
    """Test document summarization"""
    processor = DocumentProcessor()
    
    long_text = ". ".join([f"Sentence {i}" for i in range(20)]) + "."
    summary = processor.summarize_document(long_text, max_length=100)
    
    # Summary should be shorter than original
    assert len(summary) <= 100
    assert len(summary) > 0

def test_extract_metadata():
    """Test metadata extraction"""
    processor = DocumentProcessor()
    
    text = "This is a financial document about stocks and investments. It contains important market analysis."
    metadata = processor.extract_metadata(text)
    
    # Should contain expected metadata fields
    assert "word_count" in metadata
    assert "character_count" in metadata
    assert "financial_terms" in metadata
    assert "document_type" in metadata
    
    # Word count should be reasonable
    assert metadata["word_count"] > 0
    assert isinstance(metadata["financial_terms"], list)