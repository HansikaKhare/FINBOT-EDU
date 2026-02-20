import pytest
from app.core.vector_db import VectorDatabase

def test_vector_db_initialization():
    """Test that VectorDatabase initializes correctly"""
    db = VectorDatabase()
    assert db.client is not None
    assert db.collection is not None

def test_add_and_search_document():
    """Test adding a document and searching for it"""
    db = VectorDatabase()
    
    # Add a test document
    doc_id = "test_doc_1"
    content = "This is a test financial document about stock market analysis and investment strategies."
    metadata = {"title": "Test Financial Report", "category": "stocks"}
    
    result_id = db.add_document(doc_id, content, metadata)
    assert result_id == doc_id
    
    # Search for similar content
    results = db.search_similar("stock market investment", n_results=3)
    assert len(results) > 0
    assert any(r['metadata']['document_id'] == doc_id for r in results)

def test_chunk_text():
    """Test text chunking functionality"""
    db = VectorDatabase()
    
    # Test with long text
    long_text = " ".join(["word"] * 2000)  # 2000 words
    chunks = db._chunk_text(long_text, chunk_size=500, overlap=50)
    
    assert len(chunks) > 0
    # Each chunk should be roughly the right size
    for chunk in chunks:
        word_count = len(chunk.split())
        assert 450 <= word_count <= 550  # Allow some variation due to overlap

def test_get_document_chunks():
    """Test retrieving document chunks"""
    db = VectorDatabase()
    
    doc_id = "test_doc_2"
    content = "Chunk 1 content. " * 100 + "Chunk 2 content. " * 100
    db.add_document(doc_id, content)
    
    chunks = db.get_document_chunks(doc_id)
    assert len(chunks) > 0
    assert all(chunk['metadata']['document_id'] == doc_id for chunk in chunks)