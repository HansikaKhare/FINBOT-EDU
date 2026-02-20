import chromadb
from chromadb.config import Settings
from typing import List, Dict, Any
from app.core.config import settings
import uuid

class VectorDatabase:
    def __init__(self):
        self.client = chromadb.PersistentClient(
            path=settings.CHROMA_DB_PATH,
            settings=Settings(anonymized_telemetry=False)
        )
        self.collection = self.client.get_or_create_collection(
            name="finance_documents",
            metadata={"description": "Financial documents and knowledge base"}
        )
    
    def add_document(self, document_id: str, content: str, metadata: Dict[str, Any] = None) -> str:
        """Add a document to the vector database"""
        if metadata is None:
            metadata = {}
        
        # Split content into chunks for better embedding
        chunks = self._chunk_text(content)
        ids = []
        documents = []
        metadatas = []
        
        for i, chunk in enumerate(chunks):
            chunk_id = f"{document_id}_chunk_{i}"
            ids.append(chunk_id)
            documents.append(chunk)
            chunk_metadata = metadata.copy()
            chunk_metadata["document_id"] = document_id
            chunk_metadata["chunk_index"] = i
            chunk_metadata["total_chunks"] = len(chunks)
            metadatas.append(chunk_metadata)
        
        self.collection.add(
            ids=ids,
            documents=documents,
            metadatas=metadatas
        )
        
        return document_id
    
    def search_similar(self, query: str, n_results: int = 5, 
                      document_id: str = None) -> List[Dict[str, Any]]:
        """Search for similar documents or chunks"""
        filters = {}
        if document_id:
            filters["document_id"] = document_id
            
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results,
            where=filters if filters else None
        )
        
        formatted_results = []
        for i in range(len(results['ids'][0])):
            formatted_results.append({
                'id': results['ids'][0][i],
                'document': results['documents'][0][i],
                'metadata': results['metadatas'][0][i],
                'distance': results['distances'][0][i] if results['distances'] else None
            })
        
        return formatted_results
    
    def get_document_chunks(self, document_id: str) -> List[Dict[str, Any]]:
        """Retrieve all chunks for a specific document"""
        results = self.collection.get(
            where={"document_id": document_id}
        )
        
        chunks = []
        for i in range(len(results['ids'])):
            chunks.append({
                'id': results['ids'][i],
                'content': results['documents'][i],
                'metadata': results['metadatas'][i]
            })
        
        # Sort by chunk index
        chunks.sort(key=lambda x: x['metadata'].get('chunk_index', 0))
        return chunks
    
    def delete_document(self, document_id: str) -> bool:
        """Delete a document and all its chunks"""
        try:
            # Get all chunks for this document
            chunks = self.collection.get(where={"document_id": document_id})
            if chunks['ids']:
                self.collection.delete(ids=chunks['ids'])
            return True
        except Exception as e:
            print(f"Error deleting document: {e}")
            return False
    
    def _chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 100) -> List[str]:
        """Split text into overlapping chunks"""
        words = text.split()
        chunks = []
        
        for i in range(0, len(words), chunk_size - overlap):
            chunk_words = words[i:i + chunk_size]
            chunk = ' '.join(chunk_words)
            if chunk.strip():
                chunks.append(chunk)
        
        return chunks

# Global instance
vector_db = VectorDatabase()