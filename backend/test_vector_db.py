from app.core.vector_db import vector_db
import uuid

def test_db():
    print("Testing Vector DB...")
    doc_id = str(uuid.uuid4())
    content = "This is a test document content for debugging."
    metadata = {"title": "Test Doc"}
    
    try:
        print(f"Adding document {doc_id}...")
        vector_db.add_document(doc_id, content, metadata)
        print("Document added successfully.")
        
        print("Searching...")
        results = vector_db.search_similar("test")
        print(f"Search results: {len(results)}")
        print(results)
        
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_db()
