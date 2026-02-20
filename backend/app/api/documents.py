from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from typing import List
import uuid
from datetime import datetime

from app.schemas.schemas import DocumentUploadRequest, DocumentResponse
from app.models.models import Document
from app.core.vector_db import vector_db
from app.utils.document_processor import document_processor

router = APIRouter()

# In-memory storage for demo (would use database in production)
documents_storage = {}

@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    title: str = Form(...)
):
    """Upload and process a financial document"""
    try:
        # Read file content
        content = await file.read()
        
        # Process based on file type
        if file.content_type == "application/pdf":
            text_content = document_processor.extract_text_from_pdf(content)
        else:
            text_content = document_processor.extract_text_from_string(content.decode('utf-8'))
        
        # Extract metadata
        metadata = document_processor.extract_metadata(text_content)
        
        # Create document object
        document_id = str(uuid.uuid4())
        document = Document(
            id=document_id,
            title=title,
            content=text_content,
            file_path=file.filename or "uploaded_file",
            uploaded_at=datetime.now(),
            processed=True,
            metadata=metadata
        )
        
        # Store in vector database
        vector_db.add_document(document_id, text_content, {
            "title": title,
            "file_name": file.filename,
            "uploaded_at": document.uploaded_at.isoformat(),
            **metadata
        })
        
        # Store in memory (demo purposes)
        documents_storage[document_id] = document
        
        return DocumentResponse(
            id=document.id,
            title=document.title,
            uploaded_at=document.uploaded_at,
            processed=document.processed
        )
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing document: {str(e)}")

@router.post("/upload-text", response_model=DocumentResponse)
async def upload_text_document(document: DocumentUploadRequest):
    """Upload a document as text content"""
    try:
        # Process text content
        text_content = document_processor.extract_text_from_string(document.content)
        
        # Extract metadata
        metadata = document_processor.extract_metadata(text_content)
        
        # Create document object
        document_id = str(uuid.uuid4())
        document_obj = Document(
            id=document_id,
            title=document.title,
            content=text_content,
            file_path="text_upload",
            uploaded_at=datetime.now(),
            processed=True,
            metadata=metadata
        )
        
        # Store in vector database
        vector_db.add_document(document_id, text_content, {
            "title": document.title,
            "file_name": "text_upload",
            "uploaded_at": document_obj.uploaded_at.isoformat(),
            **metadata
        })
        
        # Store in memory (demo purposes)
        documents_storage[document_id] = document_obj
        
        return DocumentResponse(
            id=document_obj.id,
            title=document_obj.title,
            uploaded_at=document_obj.uploaded_at,
            processed=document_obj.processed
        )
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing document: {str(e)}")

@router.get("/", response_model=List[DocumentResponse])
async def list_documents():
    """List all uploaded documents"""
    return [
        DocumentResponse(
            id=doc.id,
            title=doc.title,
            uploaded_at=doc.uploaded_at,
            processed=doc.processed
        )
        for doc in documents_storage.values()
    ]

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: str):
    """Get a specific document"""
    if document_id not in documents_storage:
        raise HTTPException(status_code=404, detail="Document not found")
    
    doc = documents_storage[document_id]
    return DocumentResponse(
        id=doc.id,
        title=doc.title,
        uploaded_at=doc.uploaded_at,
        processed=doc.processed
    )

@router.delete("/{document_id}")
async def delete_document(document_id: str):
    """Delete a document"""
    if document_id not in documents_storage:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Delete from vector database
    vector_db.delete_document(document_id)
    
    # Delete from memory storage
    del documents_storage[document_id]
    
    return {"message": "Document deleted successfully"}